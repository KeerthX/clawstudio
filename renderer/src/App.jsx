import { useState, useEffect, useCallback } from 'react'
import FileTree from './components/FileTree'
import MemoryPanel from './components/MemoryPanel'
import TabBar from './components/TabBar'
import ChatArea from './components/ChatArea'
import InputBar from './components/InputBar'
import ContextPanel from './components/ContextPanel'
import StatusBar from './components/StatusBar'
import WelcomeScreen from './components/WelcomeScreen'
import { useProject } from './hooks/useProject'
import { useChat } from './hooks/useChat'
import { useMemory } from './hooks/useMemory'
import { useConversations } from './hooks/useConversations'

export default function App() {
  const { project, fileTree, openProject } = useProject()
  const [activeConversationId, setActiveConversationId] = useState(null)
  const { conversations, createConversation, deleteConversation } = useConversations(project?.id)
  const { messages, sendMessage, stopMessage, clearMessages, resetSession, isStreaming, terminalLines, lastCommand, activeFile } = useChat(
    activeConversationId,
    project
  )
  const { memories } = useMemory(project?.id)

  // Set first conversation as active when project opens
  useEffect(() => {
    if (conversations.length > 0 && !activeConversationId) {
      setActiveConversationId(conversations[0].id)
    }
  }, [conversations, activeConversationId])

  // Handle CLI launch: `claude .`
  useEffect(() => {
    const handler = (projectPath) => openProject(projectPath)
    window.electronAPI?.onOpenFromCLI(handler)
    return () => window.electronAPI?.removeAllListeners('project:open-from-cli')
  }, [openProject])

  const handleNewThread = useCallback(async () => {
    if (!project) return
    const name = `Thread ${conversations.length + 1}`
    const convo = await createConversation(project.id, name)
    setActiveConversationId(convo.id)
  }, [project, conversations, createConversation])

  const handleOpenProject = useCallback(async () => {
    const p = await openProject()
    if (p) setActiveConversationId(null)
  }, [openProject])

  // Token count estimate (rough: 4 chars ≈ 1 token)
  const tokenCount = messages.reduce((acc, m) => acc + Math.ceil(m.content.length / 4), 0)

  if (!project) {
    return <WelcomeScreen onOpen={handleOpenProject} />
  }

  return (
    <div className="flex flex-col h-screen bg-studio-bg text-studio-text overflow-hidden">
      {/* Main 3-column layout */}
      <div className="flex flex-1 min-h-0">

        {/* Left sidebar */}
        <aside className="w-[260px] flex-shrink-0 flex flex-col border-r border-studio-border bg-studio-bg">
          <FileTree tree={fileTree} projectName={project.name} />
          <MemoryPanel memories={memories} projectId={project.id} />
        </aside>

        {/* Center — chat */}
        <main className="flex flex-col flex-1 min-w-0 bg-studio-bg">
          <TabBar
            conversations={conversations}
            activeId={activeConversationId}
            onSelect={setActiveConversationId}
            onNew={handleNewThread}
            onDelete={deleteConversation}
          />
          <ChatArea
            messages={messages}
            isStreaming={isStreaming}
            onSend={(msg) => sendMessage(msg)}
          />
          <InputBar
            onSend={(msg) => sendMessage(msg)}
            onStop={stopMessage}
            onClear={clearMessages}
            onReset={resetSession}
            isStreaming={isStreaming}
            disabled={!activeConversationId}
            fileTree={fileTree}
          />
        </main>

        {/* Right sidebar — context */}
        <aside className="w-[300px] flex-shrink-0 flex flex-col border-l border-studio-border bg-studio-bg">
          <ContextPanel
            activeFile={activeFile}
            tokenCount={tokenCount}
            memories={memories}
            projectFileCount={countFiles(fileTree)}
            lastCommand={lastCommand}
          />
        </aside>
      </div>

      {/* Status bar */}
      <StatusBar
        projectPath={project.path}
        isStreaming={isStreaming}
        terminalLines={terminalLines}
      />
    </div>
  )
}

function countFiles(tree, count = 0) {
  for (const node of tree) {
    if (node.type === 'file') count++
    else if (node.children) count = countFiles(node.children, count)
  }
  return count
}
