import { useEffect, useMemo, useState } from 'react'
import {
  SLASH_TRIGGER,
  filterSlashCommands,
  type SlashCommand,
} from '../constants/slashCommands'
import { useSkillSlashCommands } from './useSkillSlashCommands'

interface UseSlashCommandsResult {
  open: boolean
  commands: SlashCommand[]
  isLoadingSkills: boolean
  activeIndex: number
  setActiveIndex: (index: number) => void
  moveSelection: (delta: number) => void
  resolveSelection: () => SlashCommand | null
}

function isTriggering(value: string): boolean {
  return value.startsWith(SLASH_TRIGGER) && !value.includes(' ')
}

export function useSlashCommands(value: string, workingDirectory: string | null): UseSlashCommandsResult {
  const [activeIndex, setActiveIndex] = useState(0)
  const triggering = isTriggering(value)
  const { commands: skillCommands, isLoading: isLoadingSkills } = useSkillSlashCommands(workingDirectory, triggering)

  const commands = useMemo(
    () => (triggering ? filterSlashCommands(value, skillCommands) : []),
    [value, triggering, skillCommands],
  )
  const open = commands.length > 0 || isLoadingSkills

  useEffect(() => {
    setActiveIndex(0)
  }, [value])

  const moveSelection = (delta: number) => {
    setActiveIndex((prev) => {
      const total = commands.length
      if (total === 0) return 0
      return (prev + delta + total) % total
    })
  }

  const resolveSelection = (): SlashCommand | null => {
    return commands[activeIndex] ?? commands[0] ?? null
  }

  return { open, commands, isLoadingSkills, activeIndex, setActiveIndex, moveSelection, resolveSelection }
}
