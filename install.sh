#!/usr/bin/env bash
# Install or update the KWin script and the panel button for the current user.
set -euo pipefail
cd "$(dirname "$(readlink -f "$0")")"

put() { # <package type> <id> <folder>
    if kpackagetool6 --type="$1" --show "$2" >/dev/null 2>&1; then
        kpackagetool6 --type="$1" -u "$3"
    else
        kpackagetool6 --type="$1" -i "$3"
    fi
}
put KWin/Script swapscreens script
put Plasma/Applet local.swapscreens.button widget

kwriteconfig6 --file kwinrc --group Plugins --key swapscreensEnabled true
qdbus=$(command -v qdbus-qt6 || command -v qdbus6 || command -v qdbus || true)
if [ -n "$qdbus" ]; then
    # Unload first, so an update replaces the running version.
    "$qdbus" org.kde.KWin /Scripting org.kde.kwin.Scripting.unloadScript swapscreens >/dev/null || true
    sleep 1
    "$qdbus" org.kde.KWin /KWin reconfigure || true
else
    echo "qdbus not found: log out and back in to load the script."
fi
echo "Done. Press Meta+Shift+P, or add the \"Swap Screens Button\" widget to a panel."
echo "After an update, restart the panel: systemctl --user restart plasma-plasmashell"
