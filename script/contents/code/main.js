// Swap all windows between monitors, keeping each window's share of the screen.

// Usable area of a screen (without panels).
function areaOf(screen, w) {
    const desktop = w.desktops.length ? w.desktops[0] : workspace.currentDesktop;
    return workspace.clientArea(KWin.MaximizeArea, screen, desktop);
}

function scaled(w, g, from, to) {
    const sx = to.width / from.width, sy = to.height / from.height;
    let width = g.width, height = g.height;
    if (w.resizeable) {
        width = Math.round(Math.max(w.minSize.width, g.width * sx));
        height = Math.round(Math.max(w.minSize.height, g.height * sy));
    }
    // Keep the centre at the same relative spot, then keep the window on screen.
    let x = to.x + (g.x + g.width / 2 - from.x) * sx - width / 2;
    let y = to.y + (g.y + g.height / 2 - from.y) * sy - height / 2;
    x = Math.max(to.x, Math.min(x, to.x + to.width - width));
    y = Math.max(to.y, Math.min(y, to.y + to.height - height));
    return { x: Math.round(x), y: Math.round(y), width: width, height: height };
}

// Hidden windows (minimized, or on another desktop) ignore a new size, so their
// resize waits here until they are shown. Maps a window's id to { w, geometry };
// geometry is null for maximized, fullscreen and tiled windows.
const pending = new Map();
const watched = new Set();

function isHidden(w) {
    return w.minimized || (w.desktops.length > 0
        && !w.desktops.some(d => d.id === workspace.currentDesktop.id));
}

// Make KWin fit a maximized, fullscreen or tiled window to its screen again.
function refit(w) {
    if (w.fullScreen) {
        w.fullScreen = false;
        w.fullScreen = true;
    } else if (w.maximizeMode === 3) {
        w.setMaximize(false, false);
        w.setMaximize(true, true);
    } else if (w.tile) {
        const tile = w.tile;
        w.tile = null;
        w.tile = tile;
    }
}

function applyPending() {
    for (const [id, p] of Array.from(pending)) {
        if (isHidden(p.w)) continue;
        pending.delete(id);
        if (isManaged(p.w)) refit(p.w);
        else if (p.geometry) p.w.frameGeometry = p.geometry;
    }
}

function isManaged(w) {
    return w.maximizeMode === 3 || w.fullScreen || !!w.tile;
}

function swapScreens() {
    const screens = workspace.screens;
    if (screens.length < 2) return;
    // Work out everything first: moving a window can drag its dialogs along.
    const moves = [];
    for (const w of workspace.windowList()) {
        if (!w.moveableAcrossScreens || !w.output) continue;
        const i = screens.findIndex(s => s.name === w.output.name);
        if (i < 0) continue;
        const target = screens[(i + 1) % screens.length];
        const id = String(w.internalId);
        // A window still waiting to be resized reports its old size.
        const waiting = pending.get(id);
        const current = waiting && waiting.geometry ? waiting.geometry : w.frameGeometry;
        const geometry = isManaged(w) ? null
            : scaled(w, current, areaOf(screens[i], w), areaOf(target, w));
        moves.push({ w, id, target, geometry });
    }
    for (const m of moves) workspace.sendClientToScreen(m.w, m.target);
    for (const m of moves) {
        if (m.geometry) m.w.frameGeometry = m.geometry;
        if (!isHidden(m.w)) continue;
        pending.set(m.id, { w: m.w, geometry: m.geometry });
        if (!watched.has(m.id)) {
            watched.add(m.id);
            m.w.minimizedChanged.connect(applyPending);
            m.w.desktopsChanged.connect(applyPending);
        }
    }
}

workspace.currentDesktopChanged.connect(applyPending);
workspace.windowRemoved.connect(w => {
    pending.delete(String(w.internalId));
    watched.delete(String(w.internalId));
});

registerShortcut("swapScreens", "Swap all windows between screens", "Meta+Shift+P", swapScreens);
