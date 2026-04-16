const { app, BrowserWindow, Tray, Menu, nativeImage, dialog } = require('electron');
const path = require('path');

// Set data directory before loading any server code
process.env.NODECAST_DATA_DIR = app.getPath('userData');

const PORT = process.env.PORT || 3000;

let mainWindow = null;
let tray = null;
let server = null;
let isQuitting = false;

// Enforce single instance
const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
    app.quit();
} else {
    app.on('second-instance', () => {
        if (mainWindow) {
            if (mainWindow.isMinimized()) mainWindow.restore();
            mainWindow.show();
            mainWindow.focus();
        }
    });
}

function createTray() {
    const iconPath = path.join(__dirname, 'icon.png');
    let trayIcon;
    try {
        trayIcon = nativeImage.createFromPath(iconPath).resize({ width: 16, height: 16 });
    } catch {
        trayIcon = nativeImage.createEmpty();
    }

    tray = new Tray(trayIcon);
    tray.setToolTip('NodeCast TV');

    const contextMenu = Menu.buildFromTemplate([
        {
            label: 'Show',
            click: () => {
                if (mainWindow) {
                    mainWindow.show();
                    mainWindow.focus();
                }
            }
        },
        { type: 'separator' },
        {
            label: 'Quit',
            click: () => {
                isQuitting = true;
                app.quit();
            }
        }
    ]);

    tray.setContextMenu(contextMenu);
    tray.on('double-click', () => {
        if (mainWindow) {
            mainWindow.show();
            mainWindow.focus();
        }
    });
}

function createWindow() {
    const iconPath = path.join(__dirname, 'icon.png');

    mainWindow = new BrowserWindow({
        width: 1280,
        height: 800,
        icon: iconPath,
        title: 'NodeCast TV',
        autoHideMenuBar: true,
        webPreferences: {
            contextIsolation: true
        }
    });

    mainWindow.loadURL(`http://127.0.0.1:${PORT}`);

    // Hide to tray instead of closing
    mainWindow.on('close', (event) => {
        if (!isQuitting) {
            event.preventDefault();
            mainWindow.hide();
        }
    });
}

app.on('before-quit', async () => {
    isQuitting = true;
    if (server) {
        const { stopServer } = require('../server/index');
        await stopServer(server).catch(console.error);
    }
});

app.whenReady().then(async () => {
    try {
        const { startServer } = require('../server/index');
        server = await startServer();
        createTray();
        createWindow();
    } catch (err) {
        console.error('Failed to start server:', err);
        const message = err.code === 'EADDRINUSE'
            ? `Port ${PORT} is already in use. Is another instance running?`
            : `Failed to start: ${err.message}`;
        dialog.showErrorBox('NodeCast TV', message);
        app.quit();
    }
});

app.on('window-all-closed', () => {
    // Don't quit on window close (tray keeps it alive)
});
