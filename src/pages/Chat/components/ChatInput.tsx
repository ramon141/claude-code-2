import React, { useEffect, useState } from 'react'
import PromptTemplatesModal from './PromptTemplatesModal'
import SlashCommandMenu from './SlashCommandMenu'
import WaitForDropdown from './WaitForDropdown'
import AttachedFiles from './AttachedFiles'
import WaitForChip from './WaitForChip'
import ChatInputToolbar from './ChatInputToolbar'
import PromptTextField from './PromptTextField'
import VoiceInputButton from './VoiceInputButton'
import { useSlashCommands } from '../hooks/useSlashCommands'
import { usePromptComposer } from '../hooks/usePromptComposer'
import { usePromptKeyboard } from '../hooks/usePromptKeyboard'
import { useClaudeModelOptions } from '../hooks/useClaudeModelOptions'
import { attachPastedImage, openFileDialog } from '../utils/clipboardImage'

interface Props {
  onSend: (content: string, contextFiles: string[], claudeModel: string | null, waitForPromptId: number | null, useWaitResponse: boolean) => Promise<void>
  disabled: boolean
  attachedFiles: string[]
  onAttachFiles: (paths: string[]) => void
  onRemoveFile: (path: string) => void
  currentChatName: string | null
  workingDirectory: string | null
}

const INPUT_BOX_CLASS = 'flex flex-wrap items-end gap-3 bg-claude-surface border border-claude-border rounded-2xl px-4 py-3 transition-all ease-out focus-within:border-claude-primary focus-within:-translate-y-0.5 focus-within:shadow-[0_0_0_4px_rgba(217,119,87,0.18)]'

export default function ChatInput({ onSend, disabled, attachedFiles, onAttachFiles, onRemoveFile, currentChatName, workingDirectory }: Props) {
  const [selectedModel, setSelectedModel] = useState('')
  const [showTemplates, setShowTemplates] = useState(false)
  const modelOptions = useClaudeModelOptions()
  const composer = usePromptComposer({ onSend, disabled, attachedFiles, selectedModel })
  const { wait, value } = composer
  const slash = useSlashCommands(value, workingDirectory)
  const keyboard = usePromptKeyboard({ slash, onApplyCommand: composer.applyCommand, onSubmit: composer.submit })

  // Foca o campo automaticamente ao abrir um chat novo ou trocar de chat.
  useEffect(() => {
    composer.textareaRef.current?.focus()
  }, [currentChatName]) // eslint-disable-line react-hooks/exhaustive-deps

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    keyboard.reopenMenu()
    composer.change(e)
  }

  const handleAttachClick = async () => {
    const paths = await openFileDialog()
    if (paths.length > 0) onAttachFiles(paths)
  }

  return (
    <div className="p-4 border-t border-claude-border relative">
      {showTemplates && <PromptTemplatesModal onClose={() => setShowTemplates(false)} onUse={composer.setTextAndFocus} />}
      {keyboard.menuOpen && <SlashCommandMenu commands={slash.commands} isLoading={slash.isLoadingSkills} activeIndex={slash.activeIndex} onSelect={composer.applyCommand} onHover={slash.setActiveIndex} />}
      {wait.dropdownOpen && (
        <WaitForDropdown currentChatName={currentChatName} selected={wait.promptId} useWaitResponse={wait.useResponse} onSelect={wait.select} onClose={wait.closeDropdown} />
      )}
      {wait.promptId != null && (
        <WaitForChip promptId={wait.promptId} chatName={wait.chatName} useWaitResponse={wait.useResponse} onClear={wait.clear} onUseResponseChange={wait.setUseResponse} />
      )}
      <AttachedFiles files={attachedFiles} onRemove={onRemoveFile} />
      <div className={INPUT_BOX_CLASS}>
        <ChatInputToolbar disabled={composer.busy} waitActive={wait.promptId != null} model={selectedModel} modelOptions={modelOptions}
          onAttach={handleAttachClick} onTemplates={() => setShowTemplates(true)} onToggleWait={wait.toggleDropdown} onModelChange={setSelectedModel} />
        <VoiceInputButton disabled={composer.busy} onText={composer.appendText} />
        <PromptTextField ref={composer.textareaRef} value={value} disabled={disabled} sending={composer.sending} canSend={composer.canSend}
          onChange={handleChange} onKeyDown={keyboard.handleKeyDown} onPaste={e => void attachPastedImage(e, onAttachFiles)} onSubmit={composer.submit} />
      </div>
      <p className="text-center text-claude-muted text-xs mt-2">ClaudePanel pode cometer erros. Sempre revise o código gerado.</p>
    </div>
  )
}
