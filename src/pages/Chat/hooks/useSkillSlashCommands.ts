import { useMemo } from 'react'
import type { SlashCommand } from '../constants/slashCommands'
import { SLASH_PREFIX } from '../constants/capabilities'
import { useClaudeCapabilities } from './useClaudeCapabilities'

const NO_COMMANDS: SlashCommand[] = []

interface SkillSlashCommands {
  commands: SlashCommand[]
  isLoading: boolean
}

// Skills e comandos personalizados (não-builtin) disponíveis na pasta do chat,
// no formato do menu "/". Só consulta o Claude Code quando o usuário digita "/".
export function useSkillSlashCommands(workingDirectory: string | null, enabled: boolean): SkillSlashCommands {
  const { capabilities, isLoading } = useClaudeCapabilities(workingDirectory ?? '', enabled)
  const commands = useMemo(() => {
    if (!capabilities) return NO_COMMANDS
    return capabilities.commands
      .filter(command => !command.builtin)
      .map(command => ({ command: `${SLASH_PREFIX}${command.name}`, description: command.description }))
  }, [capabilities])
  // Consulta desligada também se diz "loading" no react-query: só vale com ela ligada.
  return { commands, isLoading: enabled && !!workingDirectory && isLoading }
}
