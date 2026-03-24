/**
 * Parser — detects structured patterns in Claude's raw text stream
 * Returns tagged events for the UI to render appropriately
 */

const FILE_CREATED = /^(?:Created?|Creating) (?:file )?[`"]?([^\s`"]+\.[a-zA-Z0-9]+)[`"]?/i
const FILE_MODIFIED = /^(?:Updated?|Modified|Edited?|Writing to) [` "]?([^\s`"]+\.[a-zA-Z0-9]+)[`"]?/i
const FILE_DELETED = /^(?:Deleted?|Removed?) [` "]?([^\s`"]+\.[a-zA-Z0-9]+)[`"]?/i
const BASH_COMMAND = /^\$ (.+)/
const ERROR_LINE = /^(Error|ERROR|error)[:：]/

/**
 * Parse a single text chunk from Claude's output
 * @param {string} text
 * @returns {{ type: string, text: string, path?: string }}
 */
function parseChunk(text) {
  const trimmed = text.trim()

  // File created
  let m = trimmed.match(FILE_CREATED)
  if (m) return { type: 'file_created', text, path: m[1] }

  // File modified
  m = trimmed.match(FILE_MODIFIED)
  if (m) return { type: 'file_modified', text, path: m[1] }

  // File deleted
  m = trimmed.match(FILE_DELETED)
  if (m) return { type: 'file_deleted', text, path: m[1] }

  // Bash command output
  m = trimmed.match(BASH_COMMAND)
  if (m) return { type: 'bash', text: m[1], raw: text }

  // Error
  if (ERROR_LINE.test(trimmed)) return { type: 'error', text }

  // Plain text
  return { type: 'text', text }
}

/**
 * Build the memory injection prefix for a message
 * @param {Array} memories
 * @param {string} activeFile
 * @returns {string}
 */
function buildContextPrefix(memories, activeFile) {
  const parts = []

  if (memories && memories.length > 0) {
    parts.push('## Project Memory')
    for (const m of memories) parts.push(`- ${m.content}`)
    parts.push('')
  }

  if (activeFile) {
    parts.push(`## Active File\n${activeFile}\n`)
  }

  return parts.length > 0 ? parts.join('\n') + '\n\n' : ''
}

module.exports = { parseChunk, buildContextPrefix }
