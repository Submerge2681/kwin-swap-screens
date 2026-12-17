# Swap Screens for KDE Plasma 6

Swap all windows between two monitors with a shortcut or a panel button. Each window
keeps the share of the screen it covered.

![The icon on light and dark backgrounds](docs/icon.png)

- A window covering 40% of one monitor covers 40% of the other, in the same relative position.
- Maximized, fullscreen and snapped windows stay that way.
- Minimized windows, and windows on other virtual desktops, are resized when they're next shown.

## Install

```sh
./install.sh
```

Then press `Meta+Shift+P`, or right-click a panel, choose to add widgets, and add
**Swap Screens Button**. Change the shortcut in System Settings > Keyboard > Shortcuts >
Window Management.

Run `./install.sh` again to update, and `./uninstall.sh` to remove it.

## What's inside

- `script/`: the KWin script that does the swap and registers the shortcut.
- `widget/`: the panel button. It triggers the script's shortcut, so it needs the script enabled.

## Limits

- Tested on Plasma 6.8.4 (Wayland) with two monitors. With three or more, windows move to the next one.
- It swaps windows on all virtual desktops, not just the current one.
- Fixed-size windows only move, and apps don't shrink below their minimum size.
- After swapping a maximized or fullscreen window, the size it returns to when restored isn't scaled exactly.

## License

GPL-2.0-or-later
