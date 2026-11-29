import {PlannerError} from './pipeline.types';
import {resolveChats} from './pipelineChats';
import {EditStep, PipelineContext, ResolvedEdit} from './pipelineEdit.types';
import {MAX_EDIT_STEPS} from './pipelineEditPrompt';

function checkIdentity(step: EditStep, previous: EditStep[], draftIds: Set<number>): void {
  if (!step.key || previous.some(p => p.key === step.key)) throw new PlannerError('Passo sem chave ou com chave repetida');
  if (step.id === null) {
    if (!step.content?.trim()) throw new PlannerError('Há um prompt novo sem conteúdo');
    return;
  }
  if (!draftIds.has(step.id)) throw new PlannerError(`O prompt #${step.id} não é um rascunho editável`);
  if (previous.some(p => p.id === step.id)) throw new PlannerError(`O prompt #${step.id} apareceu duas vezes`);
}

// Só passos anteriores ou prompts já enviados: assim não há ciclo.
function checkDependency(step: EditStep, previous: EditStep[], lockedKeys: Set<string>): void {
  if (!step.dependsOn) return;
  if (previous.some(p => p.key === step.dependsOn) || lockedKeys.has(step.dependsOn)) return;
  throw new PlannerError(`Dependência inválida no passo "${step.key}"`);
}

export function normalizeEdit(steps: EditStep[], context: PipelineContext): ResolvedEdit {
  if (!Array.isArray(steps)) throw new PlannerError('Edição sem passos');
  if (steps.length > MAX_EDIT_STEPS) throw new PlannerError(`A edição passa de ${MAX_EDIT_STEPS} prompts`);

  const draftIds = new Set(context.drafts.map(p => p.id));
  const lockedKeys = new Set(context.locked.map(p => String(p.id)));
  steps.forEach((step, index) => {
    const previous = steps.slice(0, index);
    checkIdentity(step, previous, draftIds);
    checkDependency(step, previous, lockedKeys);
  });

  const resolved = resolveChats(steps, context.projects, context.allChatNames);
  return {
    newChats: resolved.newChats,
    steps: resolved.steps.map(step => ({
      ...step,
      content: step.content?.trim() || null,
      useWaitResponse: Boolean(step.dependsOn) && step.useWaitResponse === true,
    })),
  };
}
