const { spawn } = require('child_process')
const { EventEmitter } = require('events')
const { parseChunk } = require('./parser')

class ClaudeBridge extends EventEmitter {
  constructor(projectPath) {
    super()
    this.projectPath = projectPath
    this.currentProcess = null
  }

  send(message, conversationId) {
    this.stop()

    // --output-format text = streams tokens live as Claude generates them
    // --dangerously-skip-permissions = no "approve file write" blocking prompts
    this.currentProcess = spawn('claude', [
      '--print',
      '--output-format', 'text',
      '--dangerously-skip-permissions',
    ], {
      cwd: this.projectPath,
      env: { ...process.env },
      shell: true,
      windowsHide: true,
      stdio: ['pipe', 'pipe', 'pipe'],
    })

    // Write message to stdin and close
    this.currentProcess.stdin.write(message, 'utf8')
    this.currentProcess.stdin.end()

    this.currentProcess.stdout.setEncoding('utf8')
    this.currentProcess.stderr.setEncoding('utf8')

    this.currentProcess.stdout.on('data', (data) => {
      const text = data.toString()
      if (!text) return

      // Scan lines for file action patterns (Created X, Modified X, etc.)
      for (const line of text.split('\n')) {
        const parsed = parseChunk(line)
        if (parsed.type !== 'text') {
          this.emit('chunk', { conversationId, ...parsed })
        }
      }

      // Always emit the raw text for display
      this.emit('chunk', { conversationId, type: 'text', text })
    })

    this.currentProcess.stderr.on('data', (data) => {
      const text = data.toString().trim()
      if (text) this.emit('terminal', { conversationId, type: 'stderr', text })
    })

    this.currentProcess.on('exit', () => {
      this.currentProcess = null
      this.emit('end', { conversationId })
    })

    this.currentProcess.on('error', (err) => {
      this.currentProcess = null
      this.emit('error', { conversationId, message: err.message })
      this.emit('end', { conversationId })
    })
  }

  stop() {
    if (this.currentProcess) {
      this.currentProcess.kill()
      this.currentProcess = null
    }
  }

  isRunning() {
    return this.currentProcess !== null
  }
}

module.exports = { ClaudeBridge }
