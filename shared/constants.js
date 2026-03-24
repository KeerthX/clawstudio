// IPC Channel names
export const IPC = {
  // renderer → main
  DIALOG_OPEN_FOLDER: 'dialog:openFolder',
  PROJECT_OPEN: 'project:open',
  PROJECT_FILE_TREE: 'project:fileTree',
  CHAT_SEND: 'chat:send',
  CHAT_STOP: 'chat:stop',
  CONVERSATIONS_LIST: 'conversations:list',
  CONVERSATIONS_CREATE: 'conversations:create',
  CONVERSATIONS_RENAME: 'conversations:rename',
  CONVERSATIONS_DELETE: 'conversations:delete',
  MESSAGES_LIST: 'messages:list',
  MEMORY_LIST: 'memory:list',
  MEMORY_ADD: 'memory:add',
  MEMORY_DELETE: 'memory:delete',
  MEMORY_UPDATE: 'memory:update',

  // main → renderer (events)
  CHAT_CHUNK: 'chat:chunk',
  CHAT_END: 'chat:end',
  CHAT_ERROR: 'chat:error',
  FILE_ACTION: 'file:action',
  TERMINAL_OUTPUT: 'terminal:output',
  FILETREE_UPDATE: 'filetree:update',
  PROJECT_OPEN_FROM_CLI: 'project:open-from-cli',
}

export const MEMORY_TYPES = {
  PROJECT: 'project',
  USER: 'user',
  SESSION: 'session',
}

export const MESSAGE_ROLES = {
  USER: 'user',
  ASSISTANT: 'assistant',
}

export const FILE_ACTIONS = {
  CREATED: 'created',
  MODIFIED: 'modified',
  DELETED: 'deleted',
}

export const MAX_CONTEXT_TOKENS = 200000
