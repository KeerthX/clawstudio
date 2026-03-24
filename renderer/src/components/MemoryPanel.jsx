import { useState } from 'react'

export default function MemoryPanel({ memories = [], projectId }) {
  const [adding, setAdding] = useState(false)
  const [newMemory, setNewMemory] = useState('')

  const handleAdd = async () => {
    if (!newMemory.trim()) return
    await window.electronAPI?.addMemory(projectId, newMemory.trim(), 'project')
    setNewMemory('')
    setAdding(false)
    // Parent will re-fetch via useMemory hook
    window.dispatchEvent(new CustomEvent('memory-updated'))
  }

  const handleDelete = async (id) => {
    await window.electronAPI?.deleteMemory(id)
    window.dispatchEvent(new CustomEvent('memory-updated'))
  }

  return (
    <div className="border-t border-studio-border flex-shrink-0" style={{ minHeight: 120, maxHeight: 200 }}>
      {/* Header */}
      <div className="flex items-center justify-between px-4 h-[40px]">
        <span className="panel-label">MEMORY</span>
        <button
          onClick={() => setAdding(a => !a)}
          className="icon-btn w-5 h-5 text-[16px] leading-none"
          title="Add memory"
        >
          +
        </button>
      </div>

      {/* Memory list */}
      <div className="px-4 pb-3 space-y-[6px] overflow-y-auto max-h-[120px]">
        {memories.map(m => (
          <div key={m.id} className="flex items-start gap-2 group">
            <div className="w-[6px] h-[6px] rounded-full bg-studio-purple mt-[5px] flex-shrink-0" />
            <span className="text-[12.8px] text-studio-dim leading-[16px] flex-1">{m.content}</span>
            <button
              onClick={() => handleDelete(m.id)}
              className="opacity-0 group-hover:opacity-100 text-studio-muted hover:text-red-400 text-[11px] transition-opacity flex-shrink-0"
            >
              ×
            </button>
          </div>
        ))}

        {memories.length === 0 && !adding && (
          <p className="text-studio-muted text-[12px]">No memories yet</p>
        )}
      </div>

      {/* Add memory input */}
      {adding && (
        <div className="px-4 pb-3">
          <div className="flex gap-2">
            <input
              autoFocus
              value={newMemory}
              onChange={e => setNewMemory(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter') handleAdd()
                if (e.key === 'Escape') setAdding(false)
              }}
              placeholder="Add a memory..."
              className="flex-1 bg-studio-surface border border-studio-border-input rounded px-2 h-7 text-[12px] text-studio-text outline-none focus:border-studio-orange"
            />
            <button
              onClick={handleAdd}
              className="px-2 h-7 bg-studio-orange rounded text-white text-[11px] cursor-pointer"
            >
              Add
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
