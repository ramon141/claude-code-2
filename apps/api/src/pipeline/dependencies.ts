import {Prompt} from '../models';
import {PromptRepository} from '../repositories';

// Quem esperava o prompt removido passa a esperar o que ele esperava; sem isso
// ficaria preso na fila para sempre. A resposta injetada deixa de fazer sentido.
export async function detachDependents(prompts: PromptRepository, removed: Prompt): Promise<void> {
  await prompts.updateAll(
    {waitForPromptId: removed.waitForPromptId ?? null, useWaitResponse: false},
    {waitForPromptId: removed.id},
  );
}
