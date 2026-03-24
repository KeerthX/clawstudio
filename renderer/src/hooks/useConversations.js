import { useState, useEffect, useCallback } from 'react'

export function useConversations(projectId) {
  const [conversations, setConversations] = useState([])

  const fetchConversations = useCallback(async () => {
    if (!projectId) return
    const data = await window.electronAPI?.getConversations(projectId)
    setConversations(data || [])
  }, [projectId])

  useEffect(() => {
    fetchConversations()
  }, [fetchConversations])

  const createConversation = useCallback(async (pid, name) => {
    const convo = await window.electronAPI?.createConversation(pid, name)
    await fetchConversations()
    return convo
  }, [fetchConversations])

  const deleteConversation = useCallback(async (id) => {
    await window.electronAPI?.deleteConversation(id)
    await fetchConversations()
  }, [fetchConversations])

  return { conversations, createConversation, deleteConversation }
}
