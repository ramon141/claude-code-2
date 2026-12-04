import { useCallback, useEffect, useState } from 'react'
import type { ChatSessionsControllerGetPrompts200Item } from '../../../api/generated/models'
import { useChatSearch } from './useChatSearch'
import { useFindShortcut } from './useFindShortcut'

// Estado de abertura da busca no chat (Ctrl+F) somado ao resultado da busca.
export function useChatSearchPanel(prompts: ChatSessionsControllerGetPrompts200Item[], isFocused: boolean) {
  const [showSearch, setShowSearch] = useState(false)
  const search = useChatSearch(prompts)
  const { setQuery } = search
  const openSearch = useCallback(() => setShowSearch(true), [])
  const toggleSearch = useCallback(() => setShowSearch(visible => !visible), [])
  const closeSearch = useCallback(() => { setShowSearch(false); setQuery('') }, [setQuery])
  useFindShortcut(isFocused, openSearch)
  useEffect(() => { if (!showSearch) setQuery('') }, [showSearch, setQuery])
  return { showSearch, toggleSearch, closeSearch, search }
}
