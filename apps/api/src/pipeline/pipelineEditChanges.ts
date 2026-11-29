import {Prompt} from '../models';
import {EditStep, PipelineChange, PipelineContext, ResolvedEdit} from './pipelineEdit.types';

const PREVIEW_CHARS = 80;

function preview(content: string): string {
  return content.length > PREVIEW_CHARS ? `${content.substring(0, PREVIEW_CHARS)}…` : content;
}

function dependencyLabel(key: string | null, steps: EditStep[]): string {
  if (!key) return 'não espera mais ninguém';
  const target = steps.find(s => s.key === key);
  if (target && target.id === null) return `passa a esperar o prompt novo em ${target.chatName}`;
  return `passa a esperar #${target?.id ?? key}`;
}

function describeKept(step: EditStep, current: Prompt, steps: EditStep[]): PipelineChange[] {
  const changes: PipelineChange[] = [];
  if (step.content && step.content !== current.content) {
    changes.push({kind: 'update', title: `Alterar o texto de #${current.id}`, content: step.content});
  }
  if (step.chatName !== current.chatName) {
    changes.push({kind: 'move', title: `Mover #${current.id} para o chat ${step.chatName}`, content: null});
  }
  const currentKey = current.waitForPromptId ? String(current.waitForPromptId) : null;
  if (step.dependsOn !== currentKey) {
    changes.push({kind: 'relink', title: `#${current.id} ${dependencyLabel(step.dependsOn, steps)}`, content: null});
  }
  return changes;
}

// Compara a ordem dos rascunhos mantidos, chat a chat.
function describeReorder({steps}: ResolvedEdit, {drafts}: PipelineContext): PipelineChange[] {
  const chats = [...new Set(drafts.map(d => d.chatName))];
  return chats.flatMap(chatName => {
    const after = steps.filter(s => s.chatName === chatName && s.id !== null).map(s => s.id);
    const before = drafts.filter(d => d.chatName === chatName && after.includes(d.id)).map(d => d.id);
    const reordered = before.length === after.length && before.some((id, index) => id !== after[index]);
    if (!reordered) return [];
    return [{kind: 'move' as const, title: `Nova ordem em ${chatName}: ${after.map(id => `#${id}`).join(' → ')}`, content: null}];
  });
}

export function describeChanges(edit: ResolvedEdit, context: PipelineContext): PipelineChange[] {
  const kept = edit.steps.flatMap((step, index) => {
    const current = context.drafts.find(d => d.id === step.id);
    if (current) return describeKept(step, current, edit.steps);
    const next = edit.steps.slice(index + 1).find(s => s.chatName === step.chatName && s.id !== null);
    const position = next ? `, antes de #${next.id}` : ', no final';
    return [{kind: 'add' as const, title: `Novo prompt em ${step.chatName}${position}`, content: step.content}];
  });
  const removed = context.drafts
    .filter(d => !edit.steps.some(s => s.id === d.id))
    .map(d => ({kind: 'remove' as const, title: `Apagar #${d.id} (${d.chatName}): ${preview(d.content)}`, content: null}));
  return [...removed, ...kept, ...describeReorder(edit, context)];
}
