// Shows a live card when Claude uses a tool (file write, bash, etc.)
const TOOL_META = {
  // File tools
  str_replace_editor: { label: 'Edit file',   icon: '✎', color: 'text-studio-blue',   border: 'border-studio-blue/30',   bg: 'bg-studio-blue/5'   },
  Write:              { label: 'Write file',  icon: '✎', color: 'text-studio-blue',   border: 'border-studio-blue/30',   bg: 'bg-studio-blue/5'   },
  Edit:               { label: 'Edit file',   icon: '✎', color: 'text-studio-blue',   border: 'border-studio-blue/30',   bg: 'bg-studio-blue/5'   },
  MultiEdit:          { label: 'Edit file',   icon: '✎', color: 'text-studio-blue',   border: 'border-studio-blue/30',   bg: 'bg-studio-blue/5'   },
  create_file:        { label: 'Create file', icon: '+', color: 'text-studio-green',  border: 'border-studio-green/30',  bg: 'bg-studio-green/5'  },
  write_file:         { label: 'Write file',  icon: '+', color: 'text-studio-green',  border: 'border-studio-green/30',  bg: 'bg-studio-green/5'  },
  // Bash
  Bash:               { label: 'Run command', icon: '$', color: 'text-studio-yellow', border: 'border-studio-yellow/30', bg: 'bg-studio-yellow/5' },
  bash:               { label: 'Run command', icon: '$', color: 'text-studio-yellow', border: 'border-studio-yellow/30', bg: 'bg-studio-yellow/5' },
  execute_bash:       { label: 'Run command', icon: '$', color: 'text-studio-yellow', border: 'border-studio-yellow/30', bg: 'bg-studio-yellow/5' },
  // Read
  Read:               { label: 'Read file',   icon: '◎', color: 'text-studio-muted',  border: 'border-studio-border',    bg: 'bg-studio-surface'  },
  Glob:               { label: 'Search files',icon: '⌕', color: 'text-studio-muted',  border: 'border-studio-border',    bg: 'bg-studio-surface'  },
  Grep:               { label: 'Search code', icon: '⌕', color: 'text-studio-muted',  border: 'border-studio-border',    bg: 'bg-studio-surface'  },
}

function getDetail(name, input) {
  if (!input) return ''
  if (input.path || input.file_path) return input.path || input.file_path
  if (input.command || input.cmd) return input.command || input.cmd
  if (input.pattern) return input.pattern
  return ''
}

export default function ToolApprovalCard({ tool }) {
  const meta = TOOL_META[tool.name] || { label: tool.name, icon: '◆', color: 'text-studio-muted', border: 'border-studio-border', bg: 'bg-studio-surface' }
  const detail = getDetail(tool.name, tool.input)

  return (
    <div className={`flex items-center gap-2.5 px-3 py-2 rounded-lg border ${meta.border} ${meta.bg} w-fit max-w-full my-1`}>
      <span className={`text-[13px] font-mono font-bold ${meta.color} flex-shrink-0`}>{meta.icon}</span>
      <span className={`text-[12px] font-medium ${meta.color} flex-shrink-0`}>{meta.label}</span>
      {detail && (
        <span className="text-[12px] text-studio-dim font-mono truncate max-w-[400px]" title={detail}>
          {detail}
        </span>
      )}
    </div>
  )
}
