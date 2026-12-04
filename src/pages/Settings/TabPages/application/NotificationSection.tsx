import React, { useState } from 'react'
import { Bell } from 'lucide-react'
import { Button } from '../../../../components/ui/Button'
import { Switch } from '../../../../components/ui/Switch'
import { extractErrorMessage, type ApiError } from '../../../Setup/errorMessage'
import SectionCard from './SectionCard'
import PhoneTextarea from './PhoneTextarea'
import Feedback from './Feedback'
import { PHONE_SEPARATOR, parsePhoneList } from './phoneList'
import {
  useSetupControllerConfigureNotifications,
  useSetupControllerTestNotification,
} from '../../../../api/generated/api'

interface NotificationSectionProps {
  notificationsEnabled: boolean
  notificationPhones: string[]
}

const NO_PHONE_MESSAGE = 'Informe ao menos um número para testar.'

function useSaveNotifications() {
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)
  const { mutateAsync, isPending } = useSetupControllerConfigureNotifications()

  const save = async (enabled: boolean, phones: string[]) => {
    setError('')
    setSaved(false)
    try {
      await mutateAsync({ data: { enabled, phones } })
      setSaved(true)
    } catch (e) {
      setError(extractErrorMessage(e as ApiError))
    }
  }

  return { save, error, saved, isPending }
}

function useTestNotification() {
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)
  const { mutateAsync, isPending } = useSetupControllerTestNotification()

  const test = async (phone: string | undefined) => {
    setError('')
    setSent(false)
    if (!phone) {
      setError(NO_PHONE_MESSAGE)
      return
    }
    try {
      await mutateAsync({ data: { phone } })
      setSent(true)
    } catch (e) {
      setError(extractErrorMessage(e as ApiError))
    }
  }

  return { test, error, sent, isPending }
}

const NotificationSection: React.FC<NotificationSectionProps> = ({ notificationsEnabled, notificationPhones }) => {
  const [enabled, setEnabled] = useState(notificationsEnabled)
  const [phones, setPhones] = useState(notificationPhones.join(PHONE_SEPARATOR))
  const saving = useSaveNotifications()
  const testing = useTestNotification()

  return (
    <SectionCard
      title="Notificações WhatsApp"
      description="Envia uma mensagem quando um prompt finaliza. Um número por linha (ex: 11999998888)."
      icon={<Bell className="w-5 h-5" />}
    >
      <div className="flex items-center justify-between">
        <span className="text-claude-text text-sm">Ativar notificações ao finalizar prompt</span>
        <Switch checked={enabled} onChange={setEnabled} />
      </div>
      <PhoneTextarea value={phones} onChange={setPhones} rows={4} disabled={!enabled} />
      <p className="text-claude-muted text-xs">
        Mensagem enviada: <span className="font-mono text-claude-primary">O Chat *nome* finalizou o prompt: texto…</span>
      </p>
      <Feedback error={saving.error} success={saving.saved ? 'Configuração salva.' : ''} />
      <Feedback error={testing.error} success={testing.sent ? 'Mensagem de teste enviada.' : ''} />
      <div className="flex items-center justify-end gap-2">
        <Button type="button" variant="secondary" onClick={() => void testing.test(parsePhoneList(phones)[0])} loading={testing.isPending} disabled={!enabled}>
          Testar conexão
        </Button>
        <Button type="button" onClick={() => void saving.save(enabled, parsePhoneList(phones))} loading={saving.isPending}>
          Salvar
        </Button>
      </div>
    </SectionCard>
  )
}

export default NotificationSection
