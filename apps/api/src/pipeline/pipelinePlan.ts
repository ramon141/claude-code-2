import {PipelinePlan, PipelineStep, PlannerError, PlannerProject, ResolvedPlan} from './pipeline.types';
import {resolveChats} from './pipelineChats';
import {MAX_PIPELINE_STEPS} from './pipelinePrompt';

const TEXT_TYPE = 'string';

function isFilledText(value: string | null): value is string {
  return typeof value === TEXT_TYPE && value !== null && value.trim() !== '';
}

function normalizeStep(step: PipelineStep, previous: PipelineStep[]): PipelineStep {
  const {key, content} = step;
  if (!isFilledText(key) || !isFilledText(content)) throw new PlannerError('O Claude gerou um passo incompleto');
  if (previous.some(p => p.key === key)) throw new PlannerError(`O Claude repetiu a chave "${key}"`);

  const dependency = step.dependsOn ? previous.find(p => p.key === step.dependsOn) : undefined;
  if (step.dependsOn && !dependency) throw new PlannerError(`Dependência inválida no passo "${key}"`);

  // Dependência no mesmo chat é redundante (a fila já serializa) e a API a rejeita.
  const dependsOn = dependency && dependency.chatName !== step.chatName ? dependency.key : null;
  return {...step, content: content.trim(), dependsOn, useWaitResponse: dependsOn !== null && step.useWaitResponse === true};
}

export function normalizePlan(plan: PipelinePlan, projects: PlannerProject[], allChatNames: string[]): ResolvedPlan {
  if (!Array.isArray(plan.steps) || plan.steps.length === 0) throw new PlannerError('O Claude não gerou nenhum passo');
  if (plan.steps.length > MAX_PIPELINE_STEPS) throw new PlannerError(`O Claude gerou mais de ${MAX_PIPELINE_STEPS} passos`);
  const {steps, newChats} = resolveChats(plan.steps, projects, allChatNames);
  return {
    steps: steps.reduce<PipelineStep[]>((done, step) => [...done, normalizeStep(step, done)], []),
    newChats,
  };
}
