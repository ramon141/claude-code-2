const MAX_TEXTAREA_HEIGHT_PX = 200

// Medir o scrollHeight exige encolher o textarea. A altura do container fica travada durante
// a medição para a lista de mensagens não crescer e perder a posição do scroll.
export function resizeTextarea(textarea: HTMLTextAreaElement): void {
  const container = textarea.parentElement
  if (container) container.style.minHeight = `${container.offsetHeight}px`
  textarea.style.height = 'auto'
  textarea.style.height = `${Math.min(textarea.scrollHeight, MAX_TEXTAREA_HEIGHT_PX)}px`
  if (container) container.style.minHeight = ''
}
