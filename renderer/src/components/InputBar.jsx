import { useState, useRef, useEffect } from 'react'

const SLASH_COMMANDS = [
  { id: 'clear', label: '/clear', description: 'Clear the conversation view' },
  { id: 'reset', label: '/reset', description: 'Reset Claude session (fresh context)' },
  { id: 'mcp', label: '/mcp', description: 'List connected MCP servers' },
  { id: 'help', label: '/help', description: 'Show available commands' },
  { id: 'compact', label: '/compact', description: 'Compact conversation with summary' },
  { id: 'review', label: '/review', description: 'Review recent changes' },
]


export default function InputBar({ onSend, onStop, onClear, onReset, isStreaming, disabled, fileTree = [] }) {
  const [value, setValue] = useState('')
  const [mentionSearch, setMentionSearch] = useState(null)
  const [mentionFiles, setMentionFiles] = useState([])
  const [mentionIndex, setMentionIndex] = useState(0)
  const [slashSearch, setSlashSearch] = useState(null) // null | string
  const [slashIndex, setSlashIndex] = useState(0)
  const [attachedFiles, setAttachedFiles] = useState([]) // [{ name, path }]
  const textareaRef = useRef(null)

  // Auto-resize
  useEffect(() => {
    const el = textareaRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = Math.min(el.scrollHeight, 200) + 'px'
  }, [value])

  // Flatten file tree for @ search
  const allFiles = flattenTree(fileTree)

  const filteredSlashCommands = slashSearch !== null
    ? SLASH_COMMANDS.filter(c => c.id.startsWith(slashSearch))
    : []

  const handleChange = (e) => {
    const val = e.target.value
    setValue(val)

    // Detect / command (only at start of input)
    if (val.startsWith('/')) {
      const slashMatch = val.match(/^\/(\w*)$/)
      if (slashMatch) {
        const search = slashMatch[1].toLowerCase()
        setSlashSearch(search)
        setSlashIndex(0)
        setMentionSearch(null)
        return
      }
    }
    setSlashSearch(null)

    // Detect @ mention
    const cursor = e.target.selectionStart
    const textBefore = val.slice(0, cursor)
    const atMatch = textBefore.match(/@(\w*)$/)
    if (atMatch) {
      const search = atMatch[1].toLowerCase()
      setMentionSearch(search)
      setMentionFiles(allFiles.filter(f => f.name.toLowerCase().includes(search)).slice(0, 8))
      setMentionIndex(0)
    } else {
      setMentionSearch(null)
    }
  }

  const selectSlashCommand = (cmd) => {
    setSlashSearch(null)
    setValue('')
    if (cmd.id === 'clear') {
      onClear?.()
    } else if (cmd.id === 'reset') {
      onReset?.()
    } else if (cmd.id === 'help') {
      onSend?.('/help')
    } else {
      // Pass through to Claude
      onSend?.('/' + cmd.id)
    }
    textareaRef.current?.focus()
  }

  const selectMention = (file) => {
    // Replace the @... with nothing in text (file shown as chip instead)
    const atIdx = value.lastIndexOf('@')
    setValue(value.slice(0, atIdx))
    setMentionSearch(null)
    setAttachedFiles(prev => prev.find(f => f.path === file.path) ? prev : [...prev, file])
    textareaRef.current?.focus()
  }

  const removeAttached = (path) => {
    setAttachedFiles(prev => prev.filter(f => f.path !== path))
  }

  const handleSend = () => {
    if (isStreaming) { onStop?.(); return }
    if (!value.trim() && attachedFiles.length === 0) return
    if (disabled) return

    // Handle slash commands typed manually (e.g. user typed "/clear" and hit enter)
    const trimmed = value.trim()
    if (trimmed.startsWith('/') && !trimmed.includes(' ') && !trimmed.includes('\n')) {
      const cmdId = trimmed.slice(1).toLowerCase()
      const cmd = SLASH_COMMANDS.find(c => c.id === cmdId)
      if (cmd) { selectSlashCommand(cmd); return }
    }

    // Build message with attached file references
    let msg = trimmed
    if (attachedFiles.length > 0) {
      const refs = attachedFiles.map(f => `@${f.path}`).join(' ')
      msg = refs + (msg ? '\n\n' + msg : '')
    }

    onSend(msg)
    setValue('')
    setAttachedFiles([])
  }

  const handleKeyDown = (e) => {
    if (slashSearch !== null && filteredSlashCommands.length > 0) {
      if (e.key === 'ArrowDown') { e.preventDefault(); setSlashIndex(i => Math.min(i + 1, filteredSlashCommands.length - 1)) }
      if (e.key === 'ArrowUp') { e.preventDefault(); setSlashIndex(i => Math.max(i - 1, 0)) }
      if (e.key === 'Enter' || e.key === 'Tab') { e.preventDefault(); selectSlashCommand(filteredSlashCommands[slashIndex]); return }
      if (e.key === 'Escape') { setSlashSearch(null); return }
    }
    if (mentionSearch !== null) {
      if (e.key === 'ArrowDown') { e.preventDefault(); setMentionIndex(i => Math.min(i + 1, mentionFiles.length - 1)) }
      if (e.key === 'ArrowUp') { e.preventDefault(); setMentionIndex(i => Math.max(i - 1, 0)) }
      if (e.key === 'Enter' || e.key === 'Tab') { e.preventDefault(); if (mentionFiles[mentionIndex]) selectMention(mentionFiles[mentionIndex]) }
      if (e.key === 'Escape') setMentionSearch(null)
      return
    }
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend() }
  }

  const canSend = (value.trim() || attachedFiles.length > 0) && !disabled

  return (
    <div className="px-[max(24px,calc(50%-384px))] pb-6 flex-shrink-0">
      <div className="relative">
        {/* / slash command dropdown */}
        {slashSearch !== null && filteredSlashCommands.length > 0 && (
          <div className="absolute bottom-full mb-1 left-0 w-80 bg-studio-surface border border-studio-border rounded-lg shadow-xl overflow-hidden z-50">
            <div className="px-3 py-1.5 border-b border-studio-border text-[10px] text-studio-muted uppercase tracking-wide">Commands</div>
            {filteredSlashCommands.map((cmd, i) => (
              <div
                key={cmd.id}
                onMouseDown={() => selectSlashCommand(cmd)}
                className={`flex items-center gap-3 px-3 py-2 cursor-pointer text-[12px] ${i === slashIndex ? 'bg-studio-orange/10 text-studio-orange' : 'text-studio-dim hover:bg-white/5'}`}
              >
                <span className="font-mono text-studio-orange w-24 flex-shrink-0">{cmd.label}</span>
                <span className="text-studio-muted text-[11px]">{cmd.description}</span>
              </div>
            ))}
          </div>
        )}

        {/* @ mention dropdown */}
        {mentionSearch !== null && mentionFiles.length > 0 && (
          <div className="absolute bottom-full mb-1 left-0 w-72 bg-studio-surface border border-studio-border rounded-lg shadow-xl overflow-hidden z-50">
            {mentionFiles.map((file, i) => (
              <div
                key={file.path}
                onMouseDown={() => selectMention(file)}
                className={`flex items-center gap-2 px-3 py-2 cursor-pointer text-[12px] ${i === mentionIndex ? 'bg-studio-orange/10 text-studio-orange' : 'text-studio-dim hover:bg-white/5'}`}
              >
                <span className="font-mono text-[10px] text-studio-muted">@</span>
                <span className="truncate">{file.name}</span>
                <span className="ml-auto text-studio-muted truncate text-[10px]">{file.path}</span>
              </div>
            ))}
          </div>
        )}

        <div className="bg-studio-surface border border-studio-border-input rounded-xl shadow-lg overflow-hidden">
          {/* Attached file chips */}
          {attachedFiles.length > 0 && (
            <div className="flex flex-wrap gap-1.5 px-3 pt-2.5">
              {attachedFiles.map(f => (
                <span key={f.path} className="flex items-center gap-1 px-2 py-0.5 bg-studio-orange/10 border border-studio-orange/30 rounded text-[11px] text-studio-orange font-mono">
                  @{f.name}
                  <button onClick={() => removeAttached(f.path)} className="text-studio-orange/60 hover:text-studio-orange ml-0.5">×</button>
                </span>
              ))}
            </div>
          )}

          {/* Input row */}
          <div className="flex items-start gap-3 px-3 pt-3 pb-1 min-h-[44px]">
            <button className="icon-btn w-7 h-7 mt-0.5 flex-shrink-0" title="Attach file">
              <svg width="16" height="18" viewBox="0 0 16 18" fill="none">
                <path d="M14 8.5L7.5 15a4.5 4.5 0 01-6.36-6.36l6.87-6.87a3 3 0 014.24 4.24L5.34 13.3a1.5 1.5 0 01-2.12-2.12l6.36-6.37"
                  stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>

            <textarea
              ref={textareaRef}
              value={value}
              onChange={handleChange}
              onKeyDown={handleKeyDown}
              placeholder={disabled ? 'Open a project to start' : 'Ask Claude — @ for files, / for commands'}
              disabled={disabled}
              rows={1}
              className="flex-1 bg-transparent text-[15px] text-studio-text placeholder-studio-muted outline-none pt-1 pb-1 leading-[22px]"
            />

            <button
              onClick={handleSend}
              disabled={!canSend && !isStreaming}
              className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5 transition-colors cursor-pointer
                ${(canSend || isStreaming) ? 'bg-studio-orange hover:bg-orange-600' : 'bg-studio-muted/20 cursor-not-allowed'}`}
            >
              {isStreaming ? (
                // Stop icon
                <svg width="10" height="10" viewBox="0 0 10 10" fill="white">
                  <rect x="1" y="1" width="8" height="8" rx="1"/>
                </svg>
              ) : (
                // Send icon
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path d="M7 1L13 7L7 13M1 7h12" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              )}
            </button>
          </div>

          {/* Quick action pills */}
          <div className="flex items-center gap-1.5 px-3 pb-2.5 mt-1 flex-wrap">
            {SLASH_COMMANDS.slice(0, 4).map(cmd => (
              <button
                key={cmd.id}
                onMouseDown={(e) => { e.preventDefault(); selectSlashCommand(cmd) }}
                className="btn-pill text-[11.5px] hover:border-studio-orange hover:text-studio-orange transition-colors"
                title={cmd.description}
              >
                {cmd.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Model label */}
      <div className="flex items-center justify-between mt-1.5 px-1">
        <span className="text-[11px] text-studio-muted">Sonnet 4.6</span>
        <span className="text-[11px] text-studio-muted">Shift+Enter for new line</span>
      </div>
    </div>
  )
}

function flattenTree(nodes, result = []) {
  for (const node of nodes) {
    if (node.type === 'file') result.push(node)
    else if (node.children) flattenTree(node.children, result)
  }
  return result
}
