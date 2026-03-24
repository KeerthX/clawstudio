import { useState, useEffect, useCallback } from 'react'

export function useMemory(projectId) {
  const [memories, setMemories] = useState([])

  const fetchMemories = useCallback(async () => {
    if (!projectId) return
    const data = await window.electronAPI?.getMemories(projectId)
    setMemories(data || [])
  }, [projectId])

  useEffect(() => {
    fetchMemories()
  }, [fetchMemories])

  // Listen for manual memory updates from MemoryPanel
  useEffect(() => {
    const handler = () => fetchMemories()
    window.addEventListener('memory-updated', handler)
    return () => window.removeEventListener('memory-updated', handler)
  }, [fetchMemories])

  return { memories, refetch: fetchMemories }
}
