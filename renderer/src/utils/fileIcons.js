// File extension → display color mapping
export const FILE_COLORS = {
  js: '#eab308',
  jsx: '#eab308',
  ts: '#3b82f6',
  tsx: '#3b82f6',
  json: '#f97316',
  css: '#a855f7',
  scss: '#a855f7',
  html: '#f97316',
  md: '#888888',
  txt: '#888888',
  env: '#4ade80',
  sql: '#60a5fa',
  py: '#60a5fa',
  go: '#60a5fa',
  rs: '#f97316',
  sh: '#4ade80',
  yml: '#4ade80',
  yaml: '#4ade80',
}

export function getFileColor(ext) {
  return FILE_COLORS[ext?.toLowerCase()] || '#888888'
}

export function getFileIcon(name) {
  return 'file'
}

export function getFolderColor() {
  return '#dcb67a'
}
