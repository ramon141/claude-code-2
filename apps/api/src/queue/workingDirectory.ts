import * as fs from 'fs';

export const WORKING_DIRECTORY_UNAVAILABLE_CODE = 'WORKING_DIRECTORY_UNAVAILABLE';

// Cria a pasta se preciso. Retorna a mensagem de erro quando não for possível.
export function ensureWorkingDirectory(workingDirectory: string): string | null {
  try {
    fs.mkdirSync(workingDirectory, {recursive: true});
    return null;
  } catch (e) {
    const reason = e instanceof Error ? e.message : String(e);
    console.error(`[working-directory] ${reason}`);
    return `Não foi possível criar a pasta "${workingDirectory}". Selecione outra pasta para o projeto.`;
  }
}
