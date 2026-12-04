import { useState } from 'react'

// Estado de "aguardar outro prompt" do campo de envio.
export function useWaitFor() {
  const [promptId, setPromptId] = useState<number | null>(null)
  const [chatName, setChatName] = useState<string | null>(null)
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [useResponse, setUseResponse] = useState(false)

  const select = (id: number | null, name: string | null) => {
    setPromptId(id)
    setChatName(name)
  }
  const clear = () => select(null, null)
  const reset = () => { clear(); setUseResponse(false) }
  const toggleDropdown = () => setDropdownOpen(open => !open)
  const closeDropdown = () => setDropdownOpen(false)

  return { promptId, chatName, dropdownOpen, useResponse, setUseResponse, select, clear, reset, toggleDropdown, closeDropdown }
}
