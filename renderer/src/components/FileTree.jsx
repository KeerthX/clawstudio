import { useState } from 'react'
import { getFileIcon, getFolderColor } from '../utils/fileIcons'

function FileNode({ node, depth = 0 }) {
  const [expanded, setExpanded] = useState(depth < 1)
  const indent = depth * 14 + 8

  if (node.type === 'directory') {
    return (
      <div>
        <div
          className="flex items-center h-[28px] hover:bg-white/5 cursor-pointer group"
          style={{ paddingLeft: indent }}
          onClick={() => setExpanded(e => !e)}
        >
          {/* Chevron */}
          <svg
            className="w-[8px] h-[8px] text-studio-muted mr-[6px] flex-shrink-0 transition-transform"
            style={{ transform: expanded ? 'rotate(90deg)' : 'rotate(0deg)' }}
            viewBox="0 0 8 8" fill="currentColor"
          >
            <path d="M2 1l4 3-4 3V1z"/>
          </svg>
          {/* Folder icon */}
          <svg className="w-[14px] h-[14px] mr-[8px] flex-shrink-0" viewBox="0 0 16 16" fill="none">
            <path d="M1.5 3.5A1 1 0 012.5 2.5h4l1 1.5h6a1 1 0 011 1v7a1 1 0 01-1 1h-11a1 1 0 01-1-1v-7.5z"
              fill="#dcb67a" opacity="0.9"/>
          </svg>
          <span className="text-[13px] text-studio-folder truncate">{node.name}</span>
        </div>
        {expanded && node.children?.map(child => (
          <FileNode key={child.path} node={child} depth={depth + 1} />
        ))}
      </div>
    )
  }

  return (
    <div
      className="flex items-center h-[28px] hover:bg-white/5 cursor-pointer"
      style={{ paddingLeft: indent + 14 }}
    >
      <FileIcon name={node.name} ext={node.ext} />
      <span className="text-[12.8px] text-studio-dim truncate ml-[8px]">{node.name}</span>
    </div>
  )
}

function FileIcon({ name, ext }) {
  const colors = {
    json: '#f97316',
    ts: '#3b82f6',
    tsx: '#3b82f6',
    js: '#eab308',
    jsx: '#eab308',
    css: '#a855f7',
    html: '#f97316',
    md: '#888',
    env: '#4ade80',
    sql: '#60a5fa',
  }
  const color = colors[ext] || '#888'

  return (
    <svg className="w-[16px] h-[16px] flex-shrink-0" viewBox="0 0 16 16" fill="none">
      <path d="M9 2H3.5A1.5 1.5 0 002 3.5v9A1.5 1.5 0 003.5 14h9A1.5 1.5 0 0014 12.5V7L9 2z"
        fill={color} opacity="0.85"/>
      <path d="M9 2v5h5" stroke={color} strokeWidth="1" fill="none" opacity="0.6"/>
    </svg>
  )
}

export default function FileTree({ tree = [], projectName }) {
  return (
    <div className="flex-1 overflow-y-auto min-h-0">
      {/* Header */}
      <div className="flex items-center justify-between h-[40px] px-4 flex-shrink-0">
        <span className="panel-label">FILES</span>
        <svg className="w-[12px] h-[12px] text-studio-muted" viewBox="0 0 12 12" fill="currentColor">
          <path d="M6 0v12M0 6h12" stroke="currentColor" strokeWidth="1.5"/>
        </svg>
      </div>

      {/* Tree */}
      <div className="pb-2">
        {tree.length === 0 ? (
          <div className="px-4 py-2 text-studio-muted text-[12px]">No files</div>
        ) : (
          tree.map(node => <FileNode key={node.path} node={node} depth={0} />)
        )}
      </div>
    </div>
  )
}
