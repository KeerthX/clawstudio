const { app, BrowserWindow, ipcMain, dialog, shell } = require('electron')
const path = require('path')
const Store = require('electron-store')

const store = new Store()
let mainWindow = null

const isDev = process.env.ELECTRON_DEV === 'true'

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 900,
    minHeight: 600,
    backgroundColor: '#181818',
    titleBarStyle: process.platform === 'darwin' ? 'hiddenInset' : 'default',
    frame: process.platform !== 'darwin',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  })

  if (isDev) {
    mainWindow.loadURL('http://localhost:5173')
    mainWindow.webContents.openDevTools()
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/renderer/index.html'))
  }

  mainWindow.on('closed', () => {
    mainWindow = null
  })

  // Restore window bounds
  const bounds = store.get('windowBounds')
  if (bounds) mainWindow.setBounds(bounds)

  mainWindow.on('close', () => {
    store.set('windowBounds', mainWindow.getBounds())
  })
}

app.whenReady().then(() => {
  createWindow()

  // Setup IPC handlers after window is ready
  const { setupIPC } = require('./ipc')
  setupIPC(mainWindow)

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})

// Handle opening project from CLI: `claude .`
app.on('second-instance', (event, argv) => {
  const projectPath = argv.find(arg => arg !== '--' && !arg.startsWith('-') && arg !== process.execPath)
  if (projectPath && mainWindow) {
    mainWindow.focus()
    mainWindow.webContents.send('project:open-from-cli', projectPath)
  }
})

module.exports = { getMainWindow: () => mainWindow }
