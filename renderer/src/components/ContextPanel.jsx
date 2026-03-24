const MAX_TOKENS = 200000

export default function ContextPanel({
  activeFile,
  tokenCount = 0,
  memories = [],
  projectFileCount = 0,
  lastCommand,
}) {
  const tokenPct = Math.min((tokenCount / MAX_TOKENS) * 100, 100)
  const tokenColor = tokenPct > 80 ? 'bg-red-500' : tokenPct > 60 ? 'bg-studio-yellow' : 'bg-studio-orange'

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="flex items-center h-[53px] px-5 border-b border-studio-border flex-shrink-0">
        <span className="text-[14px] font-bold text-studio-text">Context</span>
      </div>

      {/* Stats */}
      <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">

        {/* Active File */}
        <StatSection label="ACTIVE FILE">
          <div className="card px-3 py-3">
            {activeFile ? (
              <p className="text-[11px] leading-[16px]">
                <span className="text-studio-muted">FILE </span>
                <span className="text-studio-orange">{activeFile}</span>
              </p>
            ) : (
              <p className="text-[12px] text-studio-muted">No file selected</p>
            )}
          </div>
        </StatSection>

        {/* Changes */}
        <StatSection label="CHANGES">
          <div className="card px-3 py-2.5">
            <span className="text-[13px] text-studio-dim">—</span>
          </div>
        </StatSection>

        {/* Session Context / Tokens */}
        <StatSection label="SESSION CONTEXT">
          <div className="card px-3 py-3 space-y-2">
            <p className="text-[11px] text-studio-muted uppercase tracking-wide">TOKENS USED</p>
            <p className="text-[14px] font-medium leading-none">
              <span className="text-studio-orange">{tokenCount.toLocaleString()}</span>
              <span className="text-studio-muted"> / 200k</span>
            </p>
            {/* Progress bar */}
            <div className="bg-studio-bg border border-studio-border rounded-full h-[6px] overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${tokenColor}`}
                style={{ width: `${tokenPct}%` }}
              />
            </div>
          </div>
        </StatSection>

        {/* Project Files */}
        <StatSection label="PROJECT FILES INDEXED">
          <div className="card px-3 py-2.5">
            <span className="text-[13px]">
              <span className="text-studio-orange">{projectFileCount} files</span>
              <span className="text-studio-muted"> • </span>
              <span className="text-studio-muted">indexed</span>
            </span>
          </div>
        </StatSection>

        {/* Memories Active */}
        <StatSection label="MEMORIES ACTIVE">
          <div className="card px-3 py-2.5">
            <span className="text-[13px] text-studio-orange">{memories.length} project {memories.length === 1 ? 'memory' : 'memories'}</span>
          </div>
        </StatSection>

        {/* Last Command */}
        <StatSection label="LAST COMMAND">
          <div className="card px-3 py-3">
            {lastCommand ? (
              <pre className="font-mono text-[11px] leading-[17px] whitespace-pre-wrap text-studio-green">
                {lastCommand}
              </pre>
            ) : (
              <span className="text-[12px] text-studio-muted">No commands yet</span>
            )}
          </div>
        </StatSection>

      </div>
    </div>
  )
}

function StatSection({ label, children }) {
  return (
    <div className="space-y-2">
      <p className="panel-label">{label}</p>
      {children}
    </div>
  )
}
