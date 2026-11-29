import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useQueryClient } from '@tanstack/react-query'
import { extractErrorMessage, type ApiError } from '../../../Setup/errorMessage'
import {
  useNgrokControllerToggle,
  getNgrokControllerUrlQueryKey,
  getSetupControllerConfigQueryKey,
} from '../../../../api/generated/api'

interface NgrokFormValues {
  domain: string
  authToken: string
}

export function useNgrokSettings(enabled: boolean, domain: string) {
  const { register, handleSubmit, getValues, resetField } = useForm<NgrokFormValues>({
    defaultValues: { domain, authToken: '' },
  })
  const [apiError, setApiError] = useState('')
  const [saved, setSaved] = useState(false)
  const { mutateAsync, isPending } = useNgrokControllerToggle()
  const queryClient = useQueryClient()

  const apply = async (nextEnabled: boolean, values: NgrokFormValues) => {
    setApiError('')
    setSaved(false)
    try {
      await mutateAsync({ data: { enabled: nextEnabled, ...values } })
      resetField('authToken')
      setSaved(true)
    } catch (error) {
      setApiError(extractErrorMessage(error as ApiError))
    }
    await queryClient.invalidateQueries({ queryKey: getSetupControllerConfigQueryKey() })
    await queryClient.invalidateQueries({ queryKey: getNgrokControllerUrlQueryKey() })
  }

  return {
    register,
    apiError,
    saved,
    isPending,
    toggle: (next: boolean) => void apply(next, getValues()),
    save: handleSubmit((values) => apply(enabled, values)),
  }
}
