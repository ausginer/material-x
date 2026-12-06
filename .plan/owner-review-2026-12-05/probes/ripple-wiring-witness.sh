#!/usr/bin/env bash
# Usage: witness.sh <replacement> ; runs from packages/material-x
set -u
rep="$1"
while read -r file tag; do
  cp "$file" "$file.orig"
  sed -i "s|root.querySelector<HTMLElement>('.ripple')!|${rep}|" "$file"
  out=$(aube exec vitest run -c vitest.config.ts --project browser tests/core/animations/ripple-wiring.browser.test.ts -t "of ${tag} on" 2>&1 | grep -E 'Tests ')
  mv "$file.orig" "$file"
  echo "$tag | $file | $out"
done <<'LIST'
src/button/button.ts mx-button
src/button/icon-button.ts mx-icon-button
src/button/link-button.ts mx-link-button
src/button/link-icon-button.ts mx-link-icon-button
src/button/switch-button.ts mx-switch-button
src/button/switch-icon-button.ts mx-switch-icon-button
src/card/button-card.ts mx-button-card
src/card/link-card.ts mx-link-card
src/checkbox/checkbox.ts mx-checkbox
src/fab/fab.ts mx-fab
src/fab/link-fab.ts mx-link-fab
src/list/list-button-item.ts mx-list-button-item
src/list/list-link-item.ts mx-list-link-item
src/navigation/navigation-item.ts mx-navigation-item
src/radio/radio.ts mx-radio
src/search/search-bar.ts mx-search-bar
src/switch/switch.ts mx-switch
LIST
