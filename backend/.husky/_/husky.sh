#!/bin/sh

if command -v dirname >/dev/null; then
  dir=$(dirname -- "$0")
else
  exit 0
fi

if [ -z "$HUSKY_SKIP_INIT" ]; then
  if [ -f "$dir/../.huskyrc" ]; then
    . "$dir/../.huskyrc"
  fi
fi

