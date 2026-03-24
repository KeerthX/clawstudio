const ACTION_CONFIG = {
  file_created: { label: 'Created', color: 'text-studio-green', border: 'border-studio-green/30', bg: 'bg-studio-green/5', dot: 'bg-studio-green' },
  file_modified: { label: 'Modified', color: 'text-studio-blue', border: 'border-studio-blue/30', bg: 'bg-studio-blue/5', dot: 'bg-studio-blue' },
  file_deleted: { label: 'Deleted', color: 'text-red-400', border: 'border-red-400/30', bg: 'bg-red-400/5', dot: 'bg-red-400' },
  created: { label: 'Created', color: 'text-studio-green', border: 'border-studio-green/30', bg: 'bg-studio-green/5', dot: 'bg-studio-green' },
  modified: { label: 'Modified', color: 'text-studio-blue', border: 'border-studio-blue/30', bg: 'bg-studio-blue/5', dot: 'bg-studio-blue' },
  deleted: { label: 'Deleted', color: 'text-red-400', border: 'border-red-400/30', bg: 'bg-red-400/5', dot: 'bg-red-400' },
}

export default function FileCard({ action, path }) {
  const cfg = ACTION_CONFIG[action] || ACTION_CONFIG.file_modified

  return (
    <div className={`flex items-center gap-3 px-3 py-2 rounded-lg border ${cfg.border} ${cfg.bg} w-fit max-w-full`}>
      <div className={`w-2 h-2 rounded-full flex-shrink-0 ${cfg.dot}`} />
      <span className={`text-[12px] font-medium ${cfg.color} flex-shrink-0`}>{cfg.label}</span>
      <span className="text-[12px] text-studio-dim font-mono truncate">{path}</span>
    </div>
  )
}
