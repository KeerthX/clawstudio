const { ipcMain, dialog } = require('electron')
const path = require('path')
const db = require('./memory')
const { buildFileTree, startWatching } = require('./watcher')
const { ClaudeBridge } = require('./bridge')
const { buildContextPrefix } = require('./parser')

// One bridge per conversation (reused across messages in same thread)
const bridges = new Map()
let activeProject = null

function getBridge(conversationId) {
  if (!bridges.has(conversationId) && activeProject) {
    const bridge = new ClaudeBridge(activeProject.path)
    bridges.set(conversationId, bridge)
  }
  return bridges.get(conversationId)
}

function setupIPC(win) {

  // ─── Dialog ────────────────────────────────────────────────────────────────
  ipcMain.handle('dialog:openFolder', async () => {
    const result = await dialog.showOpenDialog(win, {
      properties: ['openDirectory'],
      title: 'Open Project Folder',
    })
    if (result.canceled || !result.filePaths[0]) return null
    return result.filePaths[0]
  })

  // ─── Project ───────────────────────────────────────────────────────────────
  ipcMain.handle('project:open', async (_, projectPath) => {
    const project = db.upsertProject(projectPath)
    activeProject = project

    const tree = buildFileTree(projectPath)
    startWatching(projectPath, (updatedTree) => {
      win.webContents.send('filetree:update', updatedTree)
    })

    let convos = db.getConversations(project.id)
    if (convos.length === 0) {
      db.createConversation(project.id, 'Main')
      convos = db.getConversations(project.id)
    }

    return { project, tree, conversations: convos }
  })

  ipcMain.handle('project:fileTree', (_, projectId) => {
    const proj = db.getProjects().find(p => p.id === projectId)
    if (!proj) return []
    return buildFileTree(proj.path)
  })

  // ─── Conversations ─────────────────────────────────────────────────────────
  ipcMain.handle('conversations:list', (_, projectId) => db.getConversations(projectId))
  ipcMain.handle('conversations:create', (_, { projectId, name }) => db.createConversation(projectId, name))
  ipcMain.handle('conversations:rename', (_, { id, name }) => { db.renameConversation(id, name); return { ok: true } })
  ipcMain.handle('conversations:delete', (_, id) => {
    bridges.get(id)?.stop()
    bridges.delete(id)
    db.deleteConversation(id)
    return { ok: true }
  })

  // ─── Messages ──────────────────────────────────────────────────────────────
  ipcMain.handle('messages:list', (_, conversationId) => db.getMessages(conversationId))

  // ─── Chat ──────────────────────────────────────────────────────────────────
  ipcMain.handle('chat:send', async (_, { conversationId, message }) => {
    if (!activeProject) return { error: 'No project open' }

    // Save user message
    db.addMessage(conversationId, 'user', message)

    // Get or create bridge for this conversation
    const bridge = getBridge(conversationId)
    if (!bridge) return { error: 'Could not create bridge' }

    // Wire up events (remove old listeners first to avoid duplicates)
    bridge.removeAllListeners()

    let assistantBuffer = ''

    bridge.on('chunk', (data) => {
      if (win.isDestroyed()) return
      if (data.type === 'text') assistantBuffer += data.text
      win.webContents.send('chat:chunk', data)
    })

    bridge.on('end', (data) => {
      if (win.isDestroyed()) return
      if (assistantBuffer.trim()) {
        db.addMessage(conversationId, 'assistant', assistantBuffer)
        assistantBuffer = ''
      }
      win.webContents.send('chat:end', data)
    })

    bridge.on('error', (data) => {
      if (win.isDestroyed()) return
      assistantBuffer = ''
      win.webContents.send('chat:error', data)
      win.webContents.send('chat:end', { conversationId: data.conversationId })
    })

    bridge.on('terminal', (data) => {
      if (win.isDestroyed()) return
      win.webContents.send('terminal:output', data)
    })

    bridge.on('tool_use', (data) => {
      if (win.isDestroyed()) return
      // Send tool call to renderer for approval UI
      win.webContents.send('tool:use', data)

      // Also emit file action cards for file-related tools
      const filePath = data.input?.path || data.input?.file_path || data.input?.new_path || ''
      const fileTools = ['str_replace_editor', 'create_file', 'write_file', 'Edit', 'Write', 'MultiEdit']
      const bashTools = ['Bash', 'bash', 'execute_bash']
      if (fileTools.includes(data.name) && filePath) {
        win.webContents.send('file:action', {
          conversationId: data.conversationId,
          action: data.name === 'create_file' || data.name === 'Write' ? 'created' : 'modified',
          path: filePath,
        })
      }
      if (bashTools.includes(data.name)) {
        win.webContents.send('terminal:output', {
          conversationId: data.conversationId,
          type: 'bash',
          text: data.input?.command || data.input?.cmd || '',
        })
      }
    })

    // Inject memories as context prefix
    const memories = db.getMemories(activeProject.id)
    const prefix = buildContextPrefix(memories, null)

    // Resolve @file references — read file contents and inject
    let resolvedMessage = message
    const atRefs = message.match(/@([^\s\n]+)/g) || []
    for (const ref of atRefs) {
      const relPath = ref.slice(1)
      const absPath = path.join(activeProject.path, relPath)
      try {
        const fs = require('fs')
        const content = fs.readFileSync(absPath, 'utf8')
        const fileBlock = `\n\n--- File: ${relPath} ---\n${content}\n--- End of ${relPath} ---\n`
        resolvedMessage = resolvedMessage.replace(ref, fileBlock)
      } catch {
        // File not found — leave as-is
      }
    }

    const enrichedMessage = prefix ? prefix + resolvedMessage : resolvedMessage
    bridge.send(enrichedMessage, conversationId)
    return { ok: true }
  })

  ipcMain.handle('chat:resetSession', (_, conversationId) => {
    const bridge = bridges.get(conversationId)
    if (bridge) bridge.resetSession()
    return { ok: true }
  })

  ipcMain.handle('chat:stop', (_, conversationId) => {
    const bridge = bridges.get(conversationId)
    if (bridge) {
      bridge.stop()
      // Manually emit end so UI unblocks
      win.webContents.send('chat:end', { conversationId })
    }
    return { ok: true }
  })

  // ─── Memory ────────────────────────────────────────────────────────────────
  ipcMain.handle('memory:list', (_, projectId) => db.getMemories(projectId))
  ipcMain.handle('memory:add', (_, { projectId, content, type }) => db.addMemory(projectId, content, type))
  ipcMain.handle('memory:delete', (_, id) => { db.deleteMemory(id); return { ok: true } })
  ipcMain.handle('memory:update', (_, { id, content }) => { db.updateMemory(id, content); return { ok: true } })
}

module.exports = { setupIPC }
