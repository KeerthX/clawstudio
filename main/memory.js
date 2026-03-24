/**
 * Memory — persistent storage via electron-store (JSON)
 * Phase 1 implementation. Can be swapped for SQLite later.
 */
const Store = require('electron-store')

const store = new Store({ name: 'claude-studio-data' })

let _id = store.get('_autoincrement', 0)
function nextId() {
  _id++
  store.set('_autoincrement', _id)
  return _id
}

function get(key, defaultValue) {
  return store.get(key, defaultValue)
}
function set(key, value) {
  store.set(key, value)
}

// ─── Projects ────────────────────────────────────────────────────────────────

function upsertProject(projectPath) {
  const path = require('path')
  const projects = store.get('projects', [])
  const existing = projects.find(p => p.path === projectPath)
  if (existing) {
    existing.last_opened = Date.now()
    store.set('projects', projects)
    return existing
  }
  const project = { id: nextId(), path: projectPath, name: path.basename(projectPath), last_opened: Date.now() }
  projects.push(project)
  store.set('projects', projects)
  return project
}

function getProjects() {
  return store.get('projects', []).sort((a, b) => b.last_opened - a.last_opened)
}

// ─── Conversations ────────────────────────────────────────────────────────────

function getConversations(projectId) {
  return store.get('conversations', [])
    .filter(c => c.project_id === projectId)
    .sort((a, b) => b.created_at - a.created_at)
}

function createConversation(projectId, name = 'Main') {
  const conversations = store.get('conversations', [])
  const conv = { id: nextId(), project_id: projectId, name, created_at: Date.now() }
  conversations.push(conv)
  store.set('conversations', conversations)
  return conv
}

function renameConversation(id, name) {
  const conversations = store.get('conversations', [])
  const conv = conversations.find(c => c.id === id)
  if (conv) {
    conv.name = name
    store.set('conversations', conversations)
  }
}

function deleteConversation(id) {
  store.set('conversations', store.get('conversations', []).filter(c => c.id !== id))
  store.set('messages', store.get('messages', []).filter(m => m.conversation_id !== id))
}

// ─── Messages ─────────────────────────────────────────────────────────────────

function getMessages(conversationId) {
  return store.get('messages', [])
    .filter(m => m.conversation_id === conversationId)
    .sort((a, b) => a.created_at - b.created_at)
}

function addMessage(conversationId, role, content) {
  const messages = store.get('messages', [])
  const msg = { id: nextId(), conversation_id: conversationId, role, content, created_at: Date.now() }
  messages.push(msg)
  store.set('messages', messages)
  return msg
}

// ─── Memories ─────────────────────────────────────────────────────────────────

function getMemories(projectId) {
  return store.get('memories', [])
    .filter(m => m.project_id === projectId)
    .sort((a, b) => b.created_at - a.created_at)
}

function addMemory(projectId, content, type = 'project') {
  const memories = store.get('memories', [])
  const mem = { id: nextId(), project_id: projectId, content, type, created_at: Date.now() }
  memories.push(mem)
  store.set('memories', memories)
  return mem
}

function deleteMemory(id) {
  store.set('memories', store.get('memories', []).filter(m => m.id !== id))
}

function updateMemory(id, content) {
  const memories = store.get('memories', [])
  const mem = memories.find(m => m.id === id)
  if (mem) {
    mem.content = content
    store.set('memories', memories)
  }
}

// ─── File Actions ──────────────────────────────────────────────────────────────

function logFileAction(messageId, projectId, action, filePath) {
  const actions = store.get('file_actions', [])
  actions.push({ id: nextId(), message_id: messageId, project_id: projectId, action, file_path: filePath, created_at: Date.now() })
  store.set('file_actions', actions)
}

module.exports = {
  upsertProject,
  getProjects,
  getConversations,
  createConversation,
  renameConversation,
  deleteConversation,
  getMessages,
  addMessage,
  getMemories,
  addMemory,
  deleteMemory,
  updateMemory,
  logFileAction,
}
