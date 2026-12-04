import React from 'react'
import { createPortal } from 'react-dom'
import { CheckCircle, X } from 'lucide-react'
import Spinner from '../ui/Spinner'
import { useEscapeKey } from '../../hooks/useEscapeKey'
import { useLoading } from '../../contexts/LoadingContext'

const PRIMARY = '#003D68'

const LOADING_BG = '#ffa000'
const ERROR_BG = '#ed2626'
const LOADING_LABEL = 'Carregando'

interface PopupConfig {
  icon: React.ReactNode
  bg: string
  label: string
}

function getConfig(type: string, message: string): PopupConfig {
  if (type === 'loading') return { icon: <Spinner size="lg" />, bg: LOADING_BG, label: LOADING_LABEL }
  if (type === 'success') return { icon: <CheckCircle className="w-16 h-16 text-white" />, bg: PRIMARY, label: message }
  return { icon: <X className="w-16 h-16 text-white" />, bg: ERROR_BG, label: message }
}

interface PopupProps {
  type: string
  message: string
  onClose: () => void
}

function PopupContent({ type, message, onClose }: PopupProps) {
  useEscapeKey(onClose)
  const current = getConfig(type, message)

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center animate-fade-in">
      <div
        className="animate-modal-in bg-white rounded-[20px] w-[400px] max-w-[90%] p-8 flex flex-col items-center justify-center text-center shadow-xl outline-none"
        onClick={(e) => e.stopPropagation()}
      >
        <div key={type} className="animate-pop rounded-full p-4 flex items-center justify-center mb-5" style={{ backgroundColor: current.bg }}>
          {current.icon}
        </div>
        <p className="font-bold text-xl my-5">{current.label}</p>
        <button
          type="button"
          onClick={onClose}
          className="text-black font-medium hover:bg-gray-100 px-4 py-2 rounded-lg transition-colors"
        >
          Ok
        </button>
      </div>
    </div>,
    document.body
  )
}

const LoadingPopup: React.FC = () => {
  const { isOpen, handleClose, type, message } = useLoading()
  if (!isOpen) return null
  return <PopupContent type={type} message={message} onClose={handleClose} />
}

export default LoadingPopup
