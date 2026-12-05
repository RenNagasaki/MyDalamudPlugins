#!/bin/zsh
CH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
D=$(cd "$(dirname "$0")" && pwd)
for f in $D/out/*.svg; do
  n=$(basename $f .svg)
  "$CH" --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 --default-background-color=00000000 \
    --user-data-dir="${TMPDIR:-/tmp}/icon-render-profile" --window-size=1024,1024 --screenshot=$D/out/$n.png "file://$f" >/dev/null 2>&1
done
