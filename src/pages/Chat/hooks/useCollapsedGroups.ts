import { useCallback, useState } from 'react'
import { COLLAPSED_GROUPS_STORAGE_KEY } from '../constants/sidebar'

const loadCollapsed = (): Set<string> => {
  try {
    const stored: string[] = JSON.parse(localStorage.getItem(COLLAPSED_GROUPS_STORAGE_KEY) ?? '[]')
    return new Set(Array.isArray(stored) ? stored.filter((k) => typeof k === 'string') : [])
  } catch {
    return new Set()
  }
}

export function useCollapsedGroups() {
  const [collapsed, setCollapsed] = useState<Set<string>>(loadCollapsed)

  const toggleGroup = useCallback((key: string) => {
    setCollapsed((prev) => {
      const next = new Set(prev)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      localStorage.setItem(COLLAPSED_GROUPS_STORAGE_KEY, JSON.stringify([...next]))
      return next
    })
  }, [])

  const isCollapsed = useCallback((key: string) => collapsed.has(key), [collapsed])

  return { isCollapsed, toggleGroup }
}
