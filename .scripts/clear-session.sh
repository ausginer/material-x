#!/usr/bin/env sh
# Clears the idle role session <session name> that `cl` started: types /clear
# and Enter into its tmux pane, and nothing else. RD-177
#
# Prints one line. Exits 0 when the session is cleared, 1 when it refused and
# typed nothing, 2 when it typed and the clear isn't proved, 64 for a usage
# error.
#
# The session file and the screen are Claude Code's internals, so everything
# that this script doesn't recognize is a refusal.
set -eu

if [ $# -ne 1 ] || [ -z "$1" ]; then
  echo 'Usage: clear-session.sh "<session name>"' >&2
  exit 64
fi

name=$1
sessions=${CLAUDE_CONFIG_DIR:-$HOME/.claude}/sessions

refuse() {
  echo "Refused, nothing typed: $*."
  exit 1
}

unproved() {
  echo "Not proved: $*."
  exit 2
}

mx() {
  tmux -L mx "$@" 2>/dev/null
}

if [ "${CLAUDE_CODE_AGENT-coordinator}" != coordinator ]; then
  refuse "the caller's role is '$CLAUDE_CODE_AGENT', not coordinator"
fi

case "$name" in
  'Mx Coordinator' | 'Mx Architect Explainer')
    refuse "$name is never cleared by a script"
    ;;
  'Mx '?*) ;;
  *) refuse "'$name' is not an Mx session" ;;
esac

# The pane's process is `claude`, whose pid names its session file. The file
# has the session's current name, and tmux only the name at the start.
pane=
file=
for entry in $(mx list-panes -a -F '#{pane_id}:#{pane_pid}'); do
  candidate=$sessions/${entry#*:}.json
  if [ "$(jq -r .name "$candidate" 2>/dev/null)" = "$name" ]; then
    [ -z "$pane" ] || refuse "two panes run a session with the name $name"
    pane=${entry%%:*}
    file=$candidate
  fi
done
[ -n "$pane" ] || refuse "no pane runs a session with the name $name"

# Prints nothing when the file can't be read or has no `sessionId`.
session_id() {
  jq -r '.sessionId // empty' "$file" 2>/dev/null || :
}

# Prints the input of an idle session whose screen shows a one-line input box
# under the asked name, with the cursor at the input's end. Prints the reason
# and fails otherwise.
#
# Neither source is enough: the file says `idle` for unsent text, and the
# screen of a session with a background command looks idle. The file also keeps
# its last state when the session moves to the background, which `parkedJobId`
# shows, and when the pane shows a subagent. Only the name in the rule above the
# box says whose input it is.
#
# One tmux command reads the cursor and the screen, so both are from the same
# moment. The C locale makes awk compare bytes.
read_input() {
  status=$(jq -r 'if has("parkedJobId") then "in the background" else .status end' \
    "$file" 2>/dev/null) || status=unreadable
  if [ "$status" != idle ]; then
    echo "the session's status is '$status', not idle"
    return 1
  fi
  mx display-message -p -t "$pane" \
    '#{pane_in_mode} #{cursor_flag} #{cursor_x} #{cursor_y}' \; \
    capture-pane -p -e -t "$pane" | LC_ALL=C asked=$name awk '
      NR == 1 { typing = $1 == "0" && $2 == "1"; x = $3; y = $4; next }
      {
        gsub(/\033\[2m[^\033]*/, "")   # faint text is a placeholder
        gsub(/\033\[[0-9;]*m/, "")
        gsub(/\302\240/, " ")          # a no-break space follows the prompt
        line[NR - 2] = $0
      }
      END {
        shown = line[y - 1]
        input = line[y]
        if (!typing || shown !~ /^─/ || line[y + 1] !~ /^──────────/ ||
            input !~ /^❯( |$)/) {
          print "the screen shows no one-line input box"
          exit 1
        }
        sub(/^(─)+ /, "", shown)
        sub(/ (─)+$/, "", shown)
        if (shown != ENVIRON["asked"]) {
          print "the name above the input is not " ENVIRON["asked"]
          exit 1
        }
        sub(/^❯ ?/, "", input)
        sub(/ +$/, "", input)
        if (x != 2 + length(input)) {
          print "the cursor is not at the end of the input"
          exit 1
        }
        print input
      }'
}

before=$(session_id)
[ -n "$before" ] || refuse 'the session file has no sessionId'

input=$(read_input) || refuse "$input"
case "$input" in
  '')
    mx send-keys -l -t "$pane" /clear || refuse 'tmux did not type'
    ;;
  /clear) ;;
  *) refuse 'the input has text' ;;
esac

# Enter on an open permission prompt approves it, so Enter needs a reading of a
# ready session with exactly /clear in the input. A reading between two
# drawings of the screen can fail, so the script reads again for 3 s.
tries=30
until [ "$input" = /clear ]; do
  [ "$tries" -gt 0 ] ||
    unproved "/clear is typed and Enter is not pressed, ${input:-the input is empty}"
  tries=$((tries - 1))
  sleep 0.1
  input=$(read_input) || :
done

mx send-keys -t "$pane" Enter || unproved 'tmux did not press Enter'

tries=100
after=$(session_id)
until [ -n "$after" ] && [ "$after" != "$before" ]; do
  [ "$tries" -gt 0 ] ||
    unproved 'Enter is pressed and the sessionId did not change in 10 s'
  tries=$((tries - 1))
  sleep 0.1
  after=$(session_id)
done

printf 'Cleared %s: session %.8s is now %.8s.\n' "$name" "$before" "$after"
