import { useState, useCallback } from 'react'

export function useProject() {
  const [project, setProject] = useState(null)
  const [fileTree, setFileTree] = useState([])

  const openProject = useCallback(async (projectPath) => {
    // If no path given, show dialog
    let path = projectPath
    if (!path) {
      path = await window.electronAPI?.showOpenDialog()
      if (!path) return null
    }

    const result = await window.electronAPI?.openProject(path)
    if (!result) return null

    setProject(result.project)
    setFileTree(result.tree || [])

    // Subscribe to file tree updates
    window.electronAPI?.removeAllListeners('filetree:update')
    window.electronAPI?.onFileTreeUpdate((tree) => setFileTree(tree))

    return result.project
  }, [])

  return { project, fileTree, openProject }
}
