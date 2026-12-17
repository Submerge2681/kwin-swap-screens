#!/usr/bin/env bash
# Remove the KWin script and the panel button. Remove the button from your panel first.
set -uo pipefail
qdbus=$(command -v qdbus-qt6 || command -v qdbus6 || command -v qdbus || true)
[ -n "$qdbus" ] && "$qdbus" org.kde.KWin /Scripting org.kde.kwin.Scripting.unloadScript swapscreens >/dev/null
kpackagetool6 --type=Plasma/Applet -r local.swapscreens.button
kpackagetool6 --type=KWin/Script -r swapscreens
kwriteconfig6 --file kwinrc --group Plugins --key swapscreensEnabled --delete
