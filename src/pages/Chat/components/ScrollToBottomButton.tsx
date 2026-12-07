import { ArrowDown } from 'lucide-react'

interface Props {
  visible: boolean
  onClick: () => void
}

const VISIBLE_CLASS = 'opacity-100 translate-y-0 scale-100'
const HIDDEN_CLASS = 'opacity-0 translate-y-3 scale-75 pointer-events-none'
const BUTTON_LABEL = 'Ir para o fim do chat'

export default function ScrollToBottomButton({ onClick, visible }: Props) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={BUTTON_LABEL}
      title={BUTTON_LABEL}
      tabIndex={visible ? 0 : -1}
      aria-hidden={!visible}
      className={`absolute bottom-4 right-6 z-20 flex h-10 w-10 items-center justify-center rounded-[50%] bg-claude-primary text-white shadow-lg transition-all duration-300 ease-out hover:bg-claude-primary-hover ${visible ? VISIBLE_CLASS : HIDDEN_CLASS}`}
    >
      <ArrowDown size={20} color="white" />
    </button>
  )
}
