import FileCard from './FileCard'
import ToolApprovalCard from './ToolApprovalCard'

export default function Message({ message }) {
  const isUser = message.role === 'user'

  // Parse content for file actions embedded in assistant messages
  const blocks = parseContent(message.content, message.fileActions || [])

  if (isUser) {
    return (
      <div className="flex justify-end">
        <div className="max-w-[80%] bg-studio-surface border border-studio-border rounded-xl px-4 py-3">
          <p className="text-[14px] text-studio-text leading-[22px] whitespace-pre-wrap">{message.content}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex items-start gap-4">
      <div className="w-8 h-8 rounded-md bg-studio-orange flex-shrink-0 mt-0.5" />
      <div className="flex-1 min-w-0 space-y-2">
        {/* Tool calls — shown inline above text */}
        {message.toolCalls?.map((tool, i) => (
          <ToolApprovalCard key={`tool-${i}`} tool={tool} />
        ))}

        {blocks.map((block, i) => {
          if (block.type === 'text') {
            return (
              <div key={i} className="text-[14px] text-studio-text leading-[24px] whitespace-pre-wrap">
                {block.content}
              </div>
            )
          }
          if (block.type === 'file_created' || block.type === 'file_modified' || block.type === 'file_deleted') {
            return <FileCard key={i} action={block.type} path={block.path} />
          }
          if (block.type === 'code') {
            return (
              <pre key={i} className="bg-studio-surface border border-studio-border rounded-lg p-4 overflow-x-auto">
                <code className="text-[12px] font-mono text-studio-dim">{block.content}</code>
              </pre>
            )
          }
          return null
        })}

        {/* File action cards from IPC */}
        {message.fileActions?.map((fa, i) => (
          <FileCard key={`fa-${i}`} action={fa.action} path={fa.path} />
        ))}
      </div>
    </div>
  )
}

function parseContent(content, fileActions = []) {
  const blocks = []

  // Split on code fences
  const parts = content.split(/(```[\s\S]*?```)/g)
  for (const part of parts) {
    if (part.startsWith('```')) {
      const code = part.replace(/^```[^\n]*\n?/, '').replace(/```$/, '')
      blocks.push({ type: 'code', content: code })
    } else {
      // Check for file action patterns in text
      const lines = part.split('\n')
      let textBuffer = []
      for (const line of lines) {
        const fa = detectFileAction(line)
        if (fa) {
          if (textBuffer.length) {
            blocks.push({ type: 'text', content: textBuffer.join('\n') })
            textBuffer = []
          }
          blocks.push(fa)
        } else {
          textBuffer.push(line)
        }
      }
      if (textBuffer.length) blocks.push({ type: 'text', content: textBuffer.join('\n') })
    }
  }

  // Append any explicit file actions
  for (const fa of fileActions) {
    blocks.push({ type: fa.action, path: fa.path })
  }

  return blocks.filter(b => b.type !== 'text' || b.content.trim())
}

function detectFileAction(line) {
  const t = line.trim()
  const CREATED = /^(?:Created?|Creating) (?:file )?[`"]?([^\s`"]+\.[a-zA-Z0-9]+)[`"]?/i
  const MODIFIED = /^(?:Updated?|Modified|Edited?|Writing to) [` "]?([^\s`"]+\.[a-zA-Z0-9]+)[`"]?/i
  const DELETED = /^(?:Deleted?|Removed?) [` "]?([^\s`"]+\.[a-zA-Z0-9]+)[`"]?/i

  let m = t.match(CREATED)
  if (m) return { type: 'file_created', path: m[1] }
  m = t.match(MODIFIED)
  if (m) return { type: 'file_modified', path: m[1] }
  m = t.match(DELETED)
  if (m) return { type: 'file_deleted', path: m[1] }
  return null
}
