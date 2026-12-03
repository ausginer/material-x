#!/bin/bash
# Stub gh: no label check output beyond the label, no open issue; prints the body of an issue create.
case "$1 $2" in
  "label list") echo tokens-release ;;
  "issue list") echo "" ;;
  "issue create") shift 2; while [ $# -gt 0 ]; do [ "$1" = --body ] && printf '%s\n' "$2"; shift; done ;;
esac
