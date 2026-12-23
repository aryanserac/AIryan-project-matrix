const { app, BrowserWindow, Menu } = require('electron')
const { existsSync } = require('node:fs')
const path = require('node:path')

// Existing installations keep their saved projects and notebook in the original
// Electron profile. Respect explicit profiles and the new default on fresh installs.
const previousProfile = path.join(app.getPath('appData'), 'Serac Roadmap')
if (!app.commandLine.hasSwitch('user-data-dir') && existsSync(path.join(previousProfile, 'Local Storage'))) {
  app.setPath('userData', previousProfile)
  app.setPath('sessionData', previousProfile)
}

let mainWindow

function openProjectMatrix() {
  mainWindow = new BrowserWindow({
    title: app.name,
    icon: path.join(__dirname, 'serac-icon.png'),
    width: 1380,
    height: 940,
    minWidth: 750,
    minHeight: 540,
    show: false,
    backgroundColor: '#f9fafc',
    webPreferences: {
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false
    }
  })
  mainWindow.webContents.setWindowOpenHandler(() => ({ action: 'deny' }))
  mainWindow.webContents.on('will-navigate', event => event.preventDefault())
  mainWindow.once('ready-to-show', () => {
    // Let Windows reserve space for its taskbar and the standard title bar.
    mainWindow.maximize()
    mainWindow.show()
  })
  mainWindow.on('closed', () => { mainWindow = null })
  mainWindow.loadFile(path.join(__dirname, 'index.html'))
}

if (!app.requestSingleInstanceLock()) {
  app.quit()
} else {
  app.on('second-instance', () => {
    if (!mainWindow) return
    if (mainWindow.isMinimized()) mainWindow.restore()
    if (!mainWindow.isMaximized()) mainWindow.maximize()
    mainWindow.focus()
  })
  app.whenReady().then(() => {
    // Keep the original Windows identity in sync with build.appId for upgrades.
    app.setAppUserModelId('Serac.AI.Roadmap')
    Menu.setApplicationMenu(null)
    openProjectMatrix()
  })
  app.on('window-all-closed', () => app.quit())
}
