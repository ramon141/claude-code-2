import { useMemo } from 'react'
import type { SlashCommand } from '../constants/slashCommands'
import { SLASH_PREFIX } from '../constants/capabilities'
import { useClaudeCapabilities } from './useClaudeCapabilities'

const NO_COMMANDS: SlashCommand[] = []

// Skills e comandos personalizados (não-builtin) disponíveis na pasta do chat,
// no formato do menu "/". Só consulta o Claude Code quando o usuário digita "/".
export function useSkillSlashCommands(workingDirectory: string | null, enabled: boolean): SlashCommand[] {
  const { capabilities } = useClaudeCapabilities(workingDirectory ?? '', enabled)
  return useMemo(() => {
    if (!capabilities) return NO_COMMANDS
    return capabilities.commands
      .filter(command => !command.builtin)
      .map(command => ({ command: `${SLASH_PREFIX}${command.name}`, description: command.description }))
  }, [capabilities])
}
