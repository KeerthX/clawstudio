/**
 * Watcher — Chokidar file system watcher
 * Sends file tree updates to the renderer
 */
const chokidar = require('chokidar')
const path = require('path')
const fs = require('fs')

let watcher = null
let debounceTimer = null

function buildFileTree(rootPath) {
  const IGNORE = new Set(['node_modules', '.git', 'dist', 'build', '.next', 'out', '__pycache__'])
  const MAX_DEPTH = 5

  function readDir(dirPath, depth = 0) {
    if (depth > MAX_DEPTH) return []
    let entries
    try {
      entries = fs.readdirSync(dirPath, { withFileTypes: true })
    } catch {
      return []
    }

    return entries
      .filter(e => !IGNORE.has(e.name) && !e.name.startsWith('.') || e.name === '.env.local')
      .sort((a, b) => {
        // Folders first
        if (a.isDirectory() && !b.isDirectory()) return -1
        if (!a.isDirectory() && b.isDirectory()) return 1
        return a.name.localeCompare(b.name)
      })
      .map(e => {
        const fullPath = path.join(dirPath, e.name)
        const rel = path.relative(rootPath, fullPath)
        if (e.isDirectory()) {
          return {
            name: e.name,
            path: rel,
            type: 'directory',
            children: readDir(fullPath, depth + 1),
          }
        }
        return {
          name: e.name,
          path: rel,
          type: 'file',
          ext: path.extname(e.name).slice(1),
        }
      })
  }

  return readDir(rootPath)
}

function startWatching(projectPath, onUpdate) {
  stopWatching()

  watcher = chokidar.watch(projectPath, {
    ignored: /(node_modules|\.git|dist|build)[\\/]/,
    ignoreInitial: true,
    depth: 6,
  })

  const notify = () => {
    clearTimeout(debounceTimer)
    debounceTimer = setTimeout(() => {
      const tree = buildFileTree(projectPath)
      onUpdate(tree)
    }, 300)
  }

  watcher.on('add', notify)
  watcher.on('unlink', notify)
  watcher.on('addDir', notify)
  watcher.on('unlinkDir', notify)
}

function stopWatching() {
  if (watcher) {
    watcher.close()
    watcher = null
  }
}

module.exports = { buildFileTree, startWatching, stopWatching }
