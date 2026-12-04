import type { AnswerValue } from '../types/question'

export const QUESTION_TITLE = 'O Claude está fazendo uma pergunta'
export const MULTI_SELECT_HINT = 'Você pode marcar mais de uma opção'
export const SELECT_REQUIRED_MESSAGE = 'Escolha uma opção ou preencha "Outro"'
export const OTHER_PLACEHOLDER = 'Outro: digite sua própria resposta'
export const SUBMIT_LABEL = 'Responder'
export const SKIP_LABEL = 'Pular'
export const ANSWER_ERROR_MESSAGE =
  'Não foi possível enviar a resposta. A pergunta pode já ter sido respondida ou a execução terminou.'
export const ANSWER_SEPARATOR = ', '

export const EMPTY_ANSWER: AnswerValue = { selected: [], other: '' }
