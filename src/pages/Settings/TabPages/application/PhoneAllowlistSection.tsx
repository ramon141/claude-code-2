import React, { useState } from 'react'
import { Phone } from 'lucide-react'
import { Button } from '../../../../components/ui/Button'
import { extractErrorMessage, type ApiError } from '../../../Setup/errorMessage'
import SectionCard from './SectionCard'
import PhoneTextarea from './PhoneTextarea'
import Feedback from './Feedback'
import { PHONE_SEPARATOR, parsePhoneList } from './phoneList'
import { useSetupControllerConfigurePhones } from '../../../../api/generated/api'

interface PhoneAllowlistSectionProps {
  allowedPhones: string[]
}

function useSavePhones() {
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)
  const { mutateAsync, isPending } = useSetupControllerConfigurePhones()

  const save = async (phones: string[]) => {
    setError('')
    setSaved(false)
    try {
      await mutateAsync({ data: { phones } })
      setSaved(true)
    } catch (e) {
      setError(extractErrorMessage(e as ApiError))
    }
  }

  return { save, error, saved, isPending }
}

const PhoneAllowlistSection: React.FC<PhoneAllowlistSectionProps> = ({ allowedPhones }) => {
  const [value, setValue] = useState(allowedPhones.join(PHONE_SEPARATOR))
  const { save, error, saved, isPending } = useSavePhones()

  return (
    <SectionCard
      title="Telefones permitidos (WhatsApp)"
      description="Um número por linha (ex: 11999998888). Vazio = aceita qualquer número. Aplicado imediatamente."
      icon={<Phone className="w-5 h-5" />}
    >
      <PhoneTextarea value={value} onChange={setValue} rows={5} />
      <Feedback error={error} success={saved ? 'Telefones salvos.' : ''} />
      <Button type="button" onClick={() => void save(parsePhoneList(value))} loading={isPending} className="self-end">
        Salvar
      </Button>
    </SectionCard>
  )
}

export default PhoneAllowlistSection
