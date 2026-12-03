import Skeleton from '../../../components/ui/Skeleton'

const SKELETON_MESSAGES = [
  { promptWidth: 'w-64', outputLines: ['w-full', 'w-11/12', 'w-2/3'] },
  { promptWidth: 'w-48', outputLines: ['w-full', 'w-5/6'] },
  { promptWidth: 'w-72', outputLines: ['w-full', 'w-full', 'w-3/4', 'w-1/2'] },
]

export default function MessageListSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Carregando mensagens">
      {SKELETON_MESSAGES.map((message, index) => (
        <div key={index} className="space-y-3">
          <div className="flex justify-end">
            <Skeleton className={`h-10 max-w-[80%] rounded-2xl ${message.promptWidth}`} />
          </div>
          <div className="flex items-start gap-2">
            <Skeleton className="w-6 h-6 rounded-full flex-shrink-0" />
            <div className="w-full max-w-[90%] space-y-2 bg-claude-surface border border-claude-border rounded-2xl rounded-tl-sm px-4 py-3">
              {message.outputLines.map((width, lineIndex) => (
                <Skeleton key={lineIndex} className={`h-3 ${width}`} />
              ))}
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
