const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('electronAPI', {
  // Project
  openProject: (projectPath) => ipcRenderer.invoke('project:open', projectPath),
  showOpenDialog: () => ipcRenderer.invoke('dialog:openFolder'),
  getFileTree: (projectId) => ipcRenderer.invoke('project:fileTree', projectId),

  // Chat / Bridge
  sendMessage: (conversationId, message) => ipcRenderer.invoke('chat:send', { conversationId, message }),
  stopGeneration: (conversationId) => ipcRenderer.invoke('chat:stop', conversationId),
  resetSession: (conversationId) => ipcRenderer.invoke('chat:resetSession', conversationId),

  // Conversations
  getConversations: (projectId) => ipcRenderer.invoke('conversations:list', projectId),
  createConversation: (projectId, name) => ipcRenderer.invoke('conversations:create', { projectId, name }),
  renameConversation: (id, name) => ipcRenderer.invoke('conversations:rename', { id, name }),
  deleteConversation: (id) => ipcRenderer.invoke('conversations:delete', id),

  // Messages
  getMessages: (conversationId) => ipcRenderer.invoke('messages:list', conversationId),

  // Memory
  getMemories: (projectId) => ipcRenderer.invoke('memory:list', projectId),
  addMemory: (projectId, content, type) => ipcRenderer.invoke('memory:add', { projectId, content, type }),
  deleteMemory: (id) => ipcRenderer.invoke('memory:delete', id),
  updateMemory: (id, content) => ipcRenderer.invoke('memory:update', { id, content }),

  // Streaming events (main → renderer)
  onStreamChunk: (cb) => ipcRenderer.on('chat:chunk', (_, data) => cb(data)),
  onStreamEnd: (cb) => ipcRenderer.on('chat:end', (_, data) => cb(data)),
  onStreamError: (cb) => ipcRenderer.on('chat:error', (_, data) => cb(data)),
  onFileAction: (cb) => ipcRenderer.on('file:action', (_, data) => cb(data)),
  onTerminalOutput: (cb) => ipcRenderer.on('terminal:output', (_, data) => cb(data)),
  onFileTreeUpdate: (cb) => ipcRenderer.on('filetree:update', (_, data) => cb(data)),
  onToolUse: (cb) => ipcRenderer.on('tool:use', (_, data) => cb(data)),
  onOpenFromCLI: (cb) => ipcRenderer.on('project:open-from-cli', (_, data) => cb(data)),

  removeListener: (channel, cb) => ipcRenderer.removeListener(channel, cb),
  removeAllListeners: (channel) => ipcRenderer.removeAllListeners(channel),
})
