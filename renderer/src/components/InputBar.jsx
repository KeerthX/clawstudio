import { useState, useRef, useEffect } from 'react'

const MODES = [
  { id: 'write', label: 'Write', icon: null },
  { id: 'learn', label: 'Learn', icon: '⟨/⟩' },
  { id: 'code', label: 'Code', icon: null },
  { id: 'life', label: 'Life stuff', icon: '♡' },
  { id: 'claude', label: "Claude's choice", icon: '✦' },
]

const MODELS = ['Sonnet 4.6', 'Opus 4.6', 'Haiku 4.5']

export default function InputBar({ onSend, onStop, isStreaming, disabled, tokenCount = 0, conversationId }) {
  const [value, setValue] = useState('')
  const [activeMode, setActiveMode] = useState('write')
  const [model, setModel] = useState('Sonnet 4.6')
  const textareaRef = useRef(null)

  // Auto-resize textarea
  useEffect(() => {
    const el = textareaRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = Math.min(el.scrollHeight, 200) + 'px'
  }, [value])

  const handleSend = () => {
    if (!value.trim() || isStreaming || disabled) return
    onSend(value.trim())
    setValue('')
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="px-[max(24px,calc(50%-384px))] pb-6 flex-shrink-0">
      <div className="bg-studio-surface border border-studio-border-input rounded-xl shadow-lg overflow-hidden">
        {/* Input row */}
        <div className="flex items-start gap-3 px-3 pt-3 pb-1 min-h-[44px]">
          {/* Attachment icon */}
          <button className="icon-btn w-7 h-7 mt-0.5 flex-shrink-0">
            <svg width="16" height="18" viewBox="0 0 16 18" fill="none">
              <path d="M14 8.5L7.5 15a4.5 4.5 0 01-6.36-6.36l6.87-6.87a3 3 0 014.24 4.24L5.34 13.3a1.5 1.5 0 01-2.12-2.12l6.36-6.37"
                stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>

          {/* Textarea */}
          <textarea
            ref={textareaRef}
            value={value}
            onChange={e => setValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={disabled ? 'Open a project to start' : 'Ask Claude'}
            disabled={disabled}
            rows={1}
            className="flex-1 bg-transparent text-[15px] text-studio-text placeholder-studio-muted outline-none pt-1 pb-1 leading-[22px]"
          />

          {/* Send button */}
          <button
            onClick={isStreaming ? () => onStop?.() : handleSend}
            disabled={(!value.trim() && !isStreaming) || disabled}
            className={`
              w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5 transition-colors cursor-pointer
              ${value.trim() && !isStreaming && !disabled
                ? 'bg-studio-orange hover:bg-orange-600'
                : 'bg-studio-muted/20 cursor-not-allowed'}
            `}
          >
            {isStreaming ? (
              <svg width="12" height="14" viewBox="0 0 12 14" fill="white">
                <rect x="1" y="1" width="3" height="12" rx="1"/>
                <rect x="8" y="1" width="3" height="12" rx="1"/>
              </svg>
            ) : (
              <svg width="12" height="14" viewBox="0 0 12 14" fill="white">
                <path d="M6 1l6 12H0L6 1z" transform="rotate(0 6 7)"/>
                <path d="M0 12.5L6 1l6 11.5" fill="none" stroke="white" strokeWidth="0"/>
                <polygon points="6,0 12,13.5 0,13.5" fill="white"/>
              </svg>
            )}
          </button>
        </div>

        {/* Bottom row — mode pills + model */}
        <div className="flex items-center gap-2 px-3 pb-3 mt-1">
          {MODES.map(mode => (
            <button
              key={mode.id}
              onClick={() => setActiveMode(mode.id)}
              className={`
                btn-pill text-[12px] gap-1
                ${activeMode === mode.id ? 'border-studio-orange text-studio-orange' : ''}
              `}
            >
              {mode.icon && <span className="text-[11px]">{mode.icon}</span>}
              {mode.label}
            </button>
          ))}
        </div>
      </div>

      {/* Model selector */}
      <div className="flex items-center justify-between mt-2 px-1">
        <span className="text-[12px] text-studio-muted">{model}</span>
        <button className="icon-btn w-5 h-5">
          <svg width="13" height="13" viewBox="0 0 13 13" fill="currentColor">
            <circle cx="6.5" cy="6.5" r="5.5" stroke="currentColor" fill="none"/>
            <path d="M6.5 4v3M6.5 9v.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
          </svg>
        </button>
      </div>
    </div>
  )
}
