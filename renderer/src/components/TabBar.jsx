export default function TabBar({ conversations = [], activeId, onSelect, onNew, onDelete }) {
  return (
    <div className="flex items-center h-[48px] border-b border-studio-border px-4 gap-2 flex-shrink-0">
      {/* Thread tabs */}
      <div className="flex items-center gap-1 flex-1 min-w-0 overflow-x-auto">
        {conversations.map(conv => (
          <button
            key={conv.id}
            onClick={() => onSelect(conv.id)}
            className={`
              flex items-center gap-1.5 px-3 h-[33px] rounded-md text-[12.5px] whitespace-nowrap transition-colors cursor-pointer flex-shrink-0 group
              ${activeId === conv.id
                ? 'bg-studio-surface border border-studio-border text-studio-text'
                : 'text-studio-muted hover:text-studio-dim'}
            `}
          >
            {conv.name}
            {conversations.length > 1 && (
              <span
                onClick={e => { e.stopPropagation(); onDelete(conv.id) }}
                className="opacity-0 group-hover:opacity-100 text-studio-muted hover:text-red-400 transition-opacity text-[14px] leading-none ml-0.5"
              >
                ×
              </span>
            )}
          </button>
        ))}

        {/* New thread button */}
        <button
          onClick={onNew}
          className="flex items-center gap-1.5 px-3 h-[33px] rounded-md text-[12.5px] text-studio-muted hover:text-studio-dim transition-colors cursor-pointer flex-shrink-0"
        >
          <svg width="9" height="9" viewBox="0 0 9 9" fill="currentColor">
            <path d="M4.5 0v9M0 4.5h9" stroke="currentColor" strokeWidth="1.5"/>
          </svg>
          New thread
        </button>
      </div>

      {/* Settings */}
      <button className="icon-btn w-9 h-9 flex-shrink-0">
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
          <rect x="0.5" y="0.5" width="4" height="4" rx="0.5" stroke="currentColor"/>
          <rect x="6.5" y="0.5" width="4" height="4" rx="0.5" stroke="currentColor"/>
          <rect x="12.5" y="0.5" width="4" height="4" rx="0.5" stroke="currentColor"/>
          <rect x="0.5" y="6.5" width="4" height="4" rx="0.5" stroke="currentColor"/>
          <rect x="6.5" y="6.5" width="4" height="4" rx="0.5" stroke="currentColor"/>
          <rect x="12.5" y="6.5" width="4" height="4" rx="0.5" stroke="currentColor"/>
          <rect x="0.5" y="12.5" width="4" height="4" rx="0.5" stroke="currentColor"/>
          <rect x="6.5" y="12.5" width="4" height="4" rx="0.5" stroke="currentColor"/>
          <rect x="12.5" y="12.5" width="4" height="4" rx="0.5" stroke="currentColor"/>
        </svg>
      </button>
    </div>
  )
}
