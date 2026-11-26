const { app, BrowserWindow } = require('electron');

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1920,
    height: 1080,
    minWidth: 1280,
    minHeight: 720,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true
    }
  });

  const port = process.env.VITE_DEV_PORT || process.env.PORT || '5173';
  const devUrl = process.env.ELECTRON_START_URL || `http://127.0.0.1:${port}`;

  const loadApp = () => {
    mainWindow.loadURL(devUrl).catch(() => {
      setTimeout(loadApp, 1000);
    });
  };

  loadApp();
  mainWindow.webContents.openDevTools();
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
