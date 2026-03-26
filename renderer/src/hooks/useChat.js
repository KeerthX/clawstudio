import { useState, useEffect, useRef, useCallback } from 'react'

export function useChat(conversationId, project) {
  const [messages, setMessages] = useState([])
  const [isStreaming, setIsStreaming] = useState(false)
  const [terminalLines, setTerminalLines] = useState([])
  const [lastCommand, setLastCommand] = useState('')
  const [activeFile, setActiveFile] = useState(null)

  // Use a plain ref for the streaming text buffer — avoids stale closure issues
  const streamIdRef = useRef(null)
  const textBufferRef = useRef('')

  // Load messages when conversation changes
  useEffect(() => {
    if (!conversationId) {
      setMessages([])
      return
    }
    window.electronAPI?.getMessages(conversationId).then(msgs => {
      setMessages(msgs || [])
    })
  }, [conversationId])

  // Subscribe to streaming events
  useEffect(() => {
    if (!window.electronAPI) return

    const api = window.electronAPI
    api.removeAllListeners('chat:chunk')
    api.removeAllListeners('chat:end')
    api.removeAllListeners('chat:error')
    api.removeAllListeners('file:action')
    api.removeAllListeners('terminal:output')

    api.onStreamChunk((data) => {
      if (data.conversationId !== conversationId) return

      if (data.type === 'bash') {
        setTerminalLines(prev => [...prev.slice(-200), data.text])
        setLastCommand(data.text)
        return
      }
      if (data.type === 'error' || data.type === 'stderr') {
        setTerminalLines(prev => [...prev.slice(-200), data.text])
        return
      }
      if (data.type !== 'text') return

      // First chunk — create the assistant message
      if (!streamIdRef.current) {
        const id = Date.now()
        streamIdRef.current = id
        textBufferRef.current = ''
        setMessages(prev => [...prev, { id, role: 'assistant', content: '', fileActions: [] }])
      }

      // Accumulate into the buffer ref
      textBufferRef.current += data.text

      // Update the message content using functional setState (no stale closure)
      const id = streamIdRef.current
      const snapshot = textBufferRef.current
      setMessages(prev =>
        prev.map(m => m.id === id ? { ...m, content: snapshot } : m)
      )
    })

    api.onStreamEnd((data) => {
      if (data.conversationId !== conversationId) return
      setIsStreaming(false)
      streamIdRef.current = null
      textBufferRef.current = ''
    })

    api.onStreamError((data) => {
      if (data.conversationId !== conversationId) return
      setIsStreaming(false)
      streamIdRef.current = null
      textBufferRef.current = ''
    })

    api.onFileAction((data) => {
      if (data.conversationId !== conversationId) return
      const id = streamIdRef.current
      if (!id) return
      setMessages(prev =>
        prev.map(m => m.id === id
          ? { ...m, fileActions: [...(m.fileActions || []), { action: data.action, path: data.path }] }
          : m
        )
      )
    })

    if (api.onToolUse) {
      api.removeAllListeners('tool:use')
      api.onToolUse((data) => {
        if (data.conversationId !== conversationId) return
        const id = streamIdRef.current
        if (!id) return
        setMessages(prev =>
          prev.map(m => m.id === id
            ? { ...m, toolCalls: [...(m.toolCalls || []), data] }
            : m
          )
        )
      })
    }

    api.onTerminalOutput((data) => {
      if (data.conversationId !== conversationId) return
      setTerminalLines(prev => [...prev.slice(-200), data.text])
    })

    return () => {
      api.removeAllListeners('chat:chunk')
      api.removeAllListeners('chat:end')
      api.removeAllListeners('chat:error')
      api.removeAllListeners('file:action')
      api.removeAllListeners('terminal:output')
      api.removeAllListeners('tool:use')
    }
  }, [conversationId])

  const sendMessage = useCallback(async (text) => {
    if (!conversationId || !text.trim()) return
    const userMsg = { id: Date.now(), role: 'user', content: text }
    setMessages(prev => [...prev, userMsg])
    setIsStreaming(true)
    await window.electronAPI?.sendMessage(conversationId, text)
  }, [conversationId])

  const stopMessage = useCallback(async () => {
    if (!conversationId) return
    await window.electronAPI?.stopGeneration(conversationId)
    setIsStreaming(false)
    streamIdRef.current = null
    textBufferRef.current = ''
  }, [conversationId])

  const clearMessages = useCallback(() => {
    setMessages([])
    setTerminalLines([])
  }, [])

  const resetSession = useCallback(async () => {
    if (!conversationId) return
    await window.electronAPI?.resetSession(conversationId)
  }, [conversationId])

  return { messages, sendMessage, stopMessage, clearMessages, resetSession, isStreaming, terminalLines, lastCommand, activeFile }
}
