const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');

let mainWindow;
const keysFile = path.join(__dirname, 'keys.json');
let keysData = JSON.parse(fs.readFileSync(keysFile));

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1000,
    height: 700,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    }
  });

  mainWindow.loadFile('index.html');
}

ipcMain.on('check-key', (event, key) => {
  if (keysData.used.includes(key)) {
    event.reply('key-result', { success: true });
    mainWindow.loadFile('dashboard.html');
    return;
  }

  if (keysData.admin.includes(key)) {
    event.reply('key-result', { success: true });
    mainWindow.loadFile('dashboard.html');
    return;
  }

  if (keysData.valid.includes(key)) {
    keysData.valid = keysData.valid.filter(k => k !== key);
    keysData.used.push(key);
    fs.writeFileSync(keysFile, JSON.stringify(keysData, null, 2));
    event.reply('key-result', { success: true });
    mainWindow.loadFile('dashboard.html');
  } else {
    event.reply('key-result', { success: false });
  }
});

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
