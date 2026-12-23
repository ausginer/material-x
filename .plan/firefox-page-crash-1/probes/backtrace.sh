#!/usr/bin/env bash
# Prints what each saved core says: Firefox's own reason for a deliberate crash,
# the faulting address and code, and each thread's frames as offsets in their
# libraries, because Playwright's build has no symbols.
set -u
firefox=$(ls -d ~/.cache/ms-playwright/firefox-*/firefox | head -1)
for dir in /var/crash-reading/*/; do
  echo "== $dir"
  tr '\0' ' ' < "$dir/cmdline"; echo
  sudo gdb -batch -nx "$firefox/firefox" "$dir/core" \
    -ex 'set pagination off' \
    -ex 'printf "reason: %s\n", *(char**)&gMozCrashReason' \
    -ex 'p $_siginfo._sifields._sigfault' -ex 'p $_siginfo.si_code' \
    -ex 'info registers' -ex 'x/24i $pc-48' -ex 'bt 60' \
    -ex 'info sharedlibrary' -ex 'thread apply all bt 25' 2>&1
done
