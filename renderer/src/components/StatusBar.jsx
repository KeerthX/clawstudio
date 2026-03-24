export default function StatusBar({ projectPath, isStreaming, terminalLines = [] }) {
  const lastLine = terminalLines[terminalLines.length - 1]

  return (
    <div className="flex items-center justify-between h-[28px] border-t border-studio-border bg-studio-bg px-3 flex-shrink-0">
      {/* Left — path + process indicators */}
      <div className="flex items-center gap-4 text-[11px]">
        <span className="font-mono text-studio-muted">
          {projectPath ? `>_ ${projectPath}` : '>_ ~'}
        </span>

        {isStreaming && (
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-studio-orange animate-pulse" />
            <span className="text-studio-dim">Running</span>
          </div>
        )}
      </div>

      {/* Right — status message */}
      <div className="flex items-center gap-3 text-[11px]">
        {lastLine && (
          <span className="text-studio-muted max-w-[400px] truncate">{lastLine}</span>
        )}
        <button className="w-4 h-4 rounded-full border border-studio-muted flex items-center justify-center text-studio-muted hover:text-studio-text transition-colors">
          <span className="text-[10px] font-bold leading-none">?</span>
        </button>
      </div>
    </div>
  )
}
