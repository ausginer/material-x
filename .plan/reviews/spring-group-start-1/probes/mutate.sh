#!/usr/bin/env bash
# The review's mutations of #715's row, one engine at a time: the finding's two,
# a delay of the press alone and of the release alone, and a same-task control.
# Run from the repository's root: probes/mutate.sh <engine> <mutation>...
# Each mutation edits src/button-group/button-group.ts, runs the row, and
# restores the file.
set -u
cd "$(git rev-parse --show-toplevel)/packages/material-x" || exit 1
FILE=src/button-group/button-group.ts
LINE='^        settle(getMembers());$'
engine=${1:?engine}
shift
case $engine in
  chromium) project=spec ;;
  *) project=spec/$engine ;;
esac

for mutation in "$@"; do
  case $mutation in
    unmutated) ;;
    squeeze-next-frame)
      sed -i "s/$LINE/        requestAnimationFrame(() => settle(getMembers()));/" $FILE ;;
    squeeze-late)
      sed -i "s/$LINE/        setTimeout(() => settle(getMembers()), 50);/" $FILE ;;
    press-late)
      # The press's neighbours start a timer later; the release's start at once.
      sed -i "s/$LINE/        if (isPressed) setTimeout(() => settle(getMembers())); else settle(getMembers());/" $FILE ;;
    release-next-frame)
      # The release's neighbours start a frame later; the press's start at once.
      sed -i "s/$LINE/        if (isPressed) settle(getMembers()); else requestAnimationFrame(() => settle(getMembers()));/" $FILE ;;
    same-task-microtask)
      # Control: a microtask of the input's task, which property 5 allows.
      sed -i "s/$LINE/        queueMicrotask(() => settle(getMembers()));/" $FILE ;;
    *) echo "unknown mutation $mutation"; exit 2 ;;
  esac
  echo "## $engine $mutation"
  git diff --stat -- $FILE | tail -1
  MX_TEST_ENGINES=$engine aube exec vitest run --project "$project" \
    tests/button/press.spec.browser.test.ts -t 'task of the member' 2>&1 |
    sed 's/\x1b\[[0-9;]*m//g' | grep -E '^ +Tests |^ FAIL|^[-+] +"|^\+ +\[|^- +\[|"--_' | head -30
  git checkout -q -- $FILE
done
