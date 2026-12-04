import type { AxiosError } from 'axios'
import { toast } from 'react-toastify'
import { useTranscriptionsControllerTranscribe } from '../../../api/generated/api'
import { useMicrophone } from './useMicrophone'

const TRANSCRIPTION_ERROR = 'Não foi possível transcrever o áudio'
const NO_SPEECH_MESSAGE = 'Nenhuma fala foi reconhecida no áudio'

type ApiError = AxiosError<{ error?: { message?: string }; message?: string }>

function errorMessage(error: ApiError): string {
  return error.response?.data?.error?.message ?? error.response?.data?.message ?? TRANSCRIPTION_ERROR
}

// Grava a fala, transcreve pela API e entrega o texto reconhecido.
export function useVoiceInput(onText: (text: string) => void) {
  const transcription = useTranscriptionsControllerTranscribe<ApiError>({
    mutation: {
      onSuccess: ({ text }) => {
        if (text) onText(text)
        else toast.info(NO_SPEECH_MESSAGE)
      },
      onError: error => toast.error(errorMessage(error)),
    },
  })
  const microphone = useMicrophone(audio => transcription.mutate({ data: audio }))

  return { ...microphone, transcribing: transcription.isLoading }
}
