const { spawn } = require('child_process')
const { EventEmitter } = require('events')
const { parseChunk } = require('./parser')

class ClaudeBridge extends EventEmitter {
  constructor(projectPath) {
    super()
    this.projectPath = projectPath
    this.currentProcess = null
    this.sessionId = null // persists between messages for conversation context
  }

  send(message, conversationId) {
    this.stop()

    this._streamingReceived = false

    const args = [
      '--print',
      '--output-format', 'stream-json',
      '--verbose',
      '--dangerously-skip-permissions',
    ]

    // Resume previous session so Claude remembers the full conversation
    if (this.sessionId) {
      args.push('--resume', this.sessionId)
    }

    this.currentProcess = spawn('claude', args, {
      cwd: this.projectPath,
      env: { ...process.env },
      shell: true,
      windowsHide: true,
      stdio: ['pipe', 'pipe', 'pipe'],
    })

    this.currentProcess.stdin.write(message, 'utf8')
    this.currentProcess.stdin.end()

    this.currentProcess.stdout.setEncoding('utf8')
    this.currentProcess.stderr.setEncoding('utf8')

    let buffer = ''

    this.currentProcess.stdout.on('data', (data) => {
      buffer += data
      const lines = buffer.split('\n')
      buffer = lines.pop()
      for (const line of lines) {
        if (line.trim()) this._handleLine(line.trim(), conversationId)
      }
    })

    this.currentProcess.stderr.on('data', (data) => {
      const text = data.toString().trim()
      if (text) this.emit('terminal', { conversationId, type: 'stderr', text })
    })

    this.currentProcess.on('exit', () => {
      if (buffer.trim()) this._handleLine(buffer.trim(), conversationId)
      buffer = ''
      this.currentProcess = null
      this.emit('end', { conversationId })
    })

    this.currentProcess.on('error', (err) => {
      this.currentProcess = null
      this.emit('error', { conversationId, message: err.message })
      this.emit('end', { conversationId })
    })
  }

  _handleLine(line, conversationId) {
    let event
    try { event = JSON.parse(line) } catch { return }

    switch (event.type) {
      case 'system':
        // Save session ID on first message (no --resume yet)
        if (event.session_id && !this.sessionId) {
          this.sessionId = event.session_id
        }
        break

      case 'assistant': {
        // Only emit from assistant event if no streaming content was received
        // (with --verbose, content_block_delta fires first, then assistant fires
        //  the complete message — emitting both would double the text)
        if (!this._streamingReceived) {
          const blocks = event.message?.content || []
          for (const block of blocks) {
            if (block.type === 'text' && block.text) {
              this.emit('chunk', { conversationId, type: 'text', text: block.text })
            }
            if (block.type === 'tool_use') {
              this.emit('tool_use', { conversationId, id: block.id, name: block.name, input: block.input || {} })
            }
          }
        }
        break
      }

      case 'content_block_delta':
        if (event.delta?.type === 'text_delta' && event.delta.text) {
          this._streamingReceived = true
          this.emit('chunk', { conversationId, type: 'text', text: event.delta.text })
        }
        break

      case 'result':
        // Save session ID for future --resume calls
        if (event.session_id) this.sessionId = event.session_id
        break

      default:
        break
    }
  }

  resetSession() {
    this.sessionId = null
  }

  stop() {
    if (this.currentProcess) {
      this.currentProcess.kill()
      this.currentProcess = null
    }
  }
}

module.exports = { ClaudeBridge }
