export default function WelcomeScreen({ onOpen }) {
  return (
    <div className="flex items-center justify-center h-screen bg-studio-bg text-studio-text">
      <div className="text-center space-y-6 max-w-md px-8">
        {/* Logo */}
        <div className="flex items-center justify-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl bg-studio-orange flex items-center justify-center">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="white">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 14.5v-9l6 4.5-6 4.5z"/>
            </svg>
          </div>
          <span className="text-2xl font-bold text-studio-text">Claude Studio</span>
        </div>

        <p className="text-studio-muted text-[15px] leading-relaxed">
          A visual IDE for Claude Code. Open a project folder to get started.
        </p>

        <button
          onClick={onOpen}
          className="w-full h-11 bg-studio-orange hover:bg-orange-600 text-white rounded-lg font-medium text-[14px] transition-colors cursor-pointer"
        >
          Open Project Folder
        </button>

        <p className="text-studio-muted text-[12px]">
          Or type <code className="bg-white/5 px-1.5 py-0.5 rounded text-studio-dim font-mono">claude .</code> in any terminal
        </p>
      </div>
    </div>
  )
}
