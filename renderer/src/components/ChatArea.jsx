import { useEffect, useRef } from 'react'
import Message from './Message'

export default function ChatArea({ messages = [], isStreaming, terminalLines = [] }) {
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isStreaming])

  if (messages.length === 0 && !isStreaming) {
    return (
      <div className="flex-1 overflow-y-auto px-6 py-8">
        <div className="max-w-[768px] mx-auto">
          {/* Claude greeting */}
          <div className="flex items-start gap-4">
            <div className="w-8 h-8 rounded-md bg-studio-orange flex-shrink-0 mt-0.5" />
            <p className="text-[15px] text-studio-text leading-[24px]">
              Hey there! I'm Claude, an AI assistant. I can help you with coding, writing, analysis, math, and much more.{' '}
              <span>What would you like to work on today?</span>
            </p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 overflow-y-auto px-6 py-6 min-h-0">
      <div className="max-w-[768px] mx-auto space-y-6">
        {messages.map(msg => (
          <Message key={msg.id} message={msg} />
        ))}

        {/* Streaming indicator */}
        {isStreaming && (
          <div className="flex items-start gap-4">
            <div className="w-8 h-8 rounded-md bg-studio-orange flex-shrink-0 mt-0.5" />
            <div className="flex gap-1 mt-2">
              <span className="w-1.5 h-1.5 bg-studio-muted rounded-full animate-bounce" style={{ animationDelay: '0ms' }}/>
              <span className="w-1.5 h-1.5 bg-studio-muted rounded-full animate-bounce" style={{ animationDelay: '150ms' }}/>
              <span className="w-1.5 h-1.5 bg-studio-muted rounded-full animate-bounce" style={{ animationDelay: '300ms' }}/>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>
    </div>
  )
}
