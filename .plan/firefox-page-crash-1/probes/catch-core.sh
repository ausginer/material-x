#!/usr/bin/env bash
# The kernel's core handler on the runner: it saves the maps, the status and the
# core of a process that a signal ends. The kernel runs it as root, in the first
# namespaces, so Firefox's content sandbox doesn't hinder it.
# Arguments, from `kernel.core_pattern`: the PID, the signal, the time.
set -u
out=/var/crash-reading/${1:?}-${2:?}-${3:?}
mkdir -p "$out"
for name in maps status cmdline limits; do cat "/proc/$1/$name" > "$out/$name" 2>/dev/null; done
for task in /proc/"$1"/task/*; do echo "${task##*/} $(cat "$task/comm" 2>/dev/null)"; done > "$out/threads" 2>/dev/null
cat > "$out/core"
touch "$out/done"
