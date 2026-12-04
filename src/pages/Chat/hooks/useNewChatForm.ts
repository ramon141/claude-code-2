import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import { useChatSessionsControllerVerifySession, useProjectsControllerFind } from '../../../api/generated/api'
import type { ChatSessionsControllerCreateBody } from '../../../api/generated/models'
import { newChatSchema, SELECT_PROJECT_FIRST_ERROR, SESSION_ID_REQUIRED_ERROR, type NewChatFormValues } from '../constants/newChatForm'

type VerifyParams = { sessionId: string; workDir: string }

// Verificação de um Session ID já existente: só consulta depois que o usuário pede.
function useSessionVerification(sessionId: string | null | undefined, workDir: string | undefined, enabled: boolean) {
  const [error, setError] = useState('')
  const [params, setParams] = useState<VerifyParams | undefined>()
  const { data, isFetching } = useChatSessionsControllerVerifySession(params, { query: { enabled: !!params } })

  useEffect(() => {
    if (enabled) return
    setParams(undefined)
    setError('')
  }, [enabled])

  const verify = () => {
    const sid = sessionId?.trim()
    if (!sid) return
    if (!workDir) { setError(SELECT_PROJECT_FIRST_ERROR); return }
    setError('')
    setParams({ sessionId: sid, workDir })
  }

  return { error, setError, verify, isVerifying: isFetching, exists: data?.exists ?? null }
}

export function useNewChatForm(defaultProjectId: number | undefined, onConfirm: (data: ChatSessionsControllerCreateBody) => Promise<void>) {
  const [useExistingSession, setUseExistingSession] = useState(false)
  const form = useForm<NewChatFormValues>({
    resolver: yupResolver(newChatSchema),
    mode: 'onChange',
    defaultValues: { projectId: defaultProjectId },
  })
  const { data: projects = [] } = useProjectsControllerFind()
  const sessionId = form.watch('sessionId')
  const selectedProject = projects.find(p => p.id === Number(form.watch('projectId')))
  const verification = useSessionVerification(sessionId, selectedProject?.workDir, useExistingSession)
  const { setValue } = form

  useEffect(() => {
    if (!useExistingSession) setValue('sessionId', null)
  }, [useExistingSession, setValue])

  const submit = form.handleSubmit(async (data) => {
    if (useExistingSession && !data.sessionId?.trim()) {
      verification.setError(SESSION_ID_REQUIRED_ERROR)
      return
    }
    verification.setError('')
    await onConfirm({
      chatName: data.chatName,
      projectId: data.projectId,
      sessionId: useExistingSession ? (data.sessionId?.trim() ?? null) : null,
    })
  })

  return { form, projects, submit, useExistingSession, setUseExistingSession, sessionId, verification }
}
