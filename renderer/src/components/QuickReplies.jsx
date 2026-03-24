// Shows quick reply chips after Claude asks a question
const REPLIES = ['Yes', 'No', 'Continue', 'Tell me more', 'Skip']

export default function QuickReplies({ onSend }) {
  return (
    <div className="flex flex-wrap gap-2 mt-2 ml-12">
      {REPLIES.map(r => (
        <button
          key={r}
          onClick={() => onSend(r)}
          className="px-3 h-7 rounded-full border border-studio-border text-[12px] text-studio-dim hover:border-studio-orange hover:text-studio-orange transition-colors cursor-pointer bg-studio-surface"
        >
          {r}
        </button>
      ))}
    </div>
  )
}
