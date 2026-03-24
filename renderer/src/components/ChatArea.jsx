import { useEffect, useRef } from 'react'
import Message from './Message'
import QuickReplies from './QuickReplies'

export default function ChatArea({ messages = [], isStreaming, onSend }) {
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isStreaming])

  // Check if last assistant message ends with a question
  const lastMsg = messages[messages.length - 1]
  const showQuickReplies = !isStreaming
    && lastMsg?.role === 'assistant'
    && lastMsg.content?.trimEnd().endsWith('?')

  if (messages.length === 0 && !isStreaming) {
    return (
      <div className="flex-1 overflow-y-auto px-6 py-8">
        <div className="max-w-[768px] mx-auto">
          <div className="flex items-start gap-4">
            <div className="w-8 h-8 rounded-md bg-studio-orange flex-shrink-0 mt-0.5" />
            <p className="text-[15px] text-studio-text leading-[24px]">
              Hey there! I'm Claude. I can help you with coding, writing, analysis, and much more.
              What would you like to work on today?
            </p>
          </div>
          <QuickReplies onSend={onSend} />
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 overflow-y-auto px-6 py-6 min-h-0">
      <div className="max-w-[768px] mx-auto space-y-6">
        {messages.map((msg, i) => {
          const isLast = i === messages.length - 1
          const isQuestion = msg.role === 'assistant' && msg.content?.trimEnd().endsWith('?')
          return (
            <div key={msg.id}>
              <Message message={msg} />
              {isLast && isQuestion && !isStreaming && (
                <QuickReplies onSend={onSend} />
              )}
            </div>
          )
        })}

        {isStreaming && (
          <div className="flex items-start gap-4">
            <div className="w-8 h-8 rounded-md bg-studio-orange flex-shrink-0 mt-0.5" />
            <div className="flex gap-1 mt-3">
              <span className="w-1.5 h-1.5 bg-studio-muted rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
              <span className="w-1.5 h-1.5 bg-studio-muted rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
              <span className="w-1.5 h-1.5 bg-studio-muted rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>
    </div>
  )
}
