const { app, BrowserWindow, Menu } = require('electron')
const path = require('node:path')

let mainWindow

function openRoadmap() {
  mainWindow = new BrowserWindow({
    title: 'Serac Roadmap',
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
  mainWindow.once('ready-to-show', () => mainWindow.show())
  mainWindow.on('closed', () => { mainWindow = null })
  mainWindow.loadFile(path.join(__dirname, 'index.html'))
}

if (!app.requestSingleInstanceLock()) {
  app.quit()
} else {
  app.on('second-instance', () => {
    if (!mainWindow) return
    if (mainWindow.isMinimized()) mainWindow.restore()
    mainWindow.focus()
  })
  app.whenReady().then(() => {
    app.setAppUserModelId('Serac.AI.Roadmap')
    Menu.setApplicationMenu(null)
    openRoadmap()
  })
  app.on('window-all-closed', () => app.quit())
}
