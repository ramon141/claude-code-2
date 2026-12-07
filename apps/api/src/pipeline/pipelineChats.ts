import {sanitizeName, uniqueName} from '../services/chat-name';
import {NewChat, PlannerError, PlannerProject} from './pipeline.types';

type ChatRef = {projectId: number; chatName: string};

export function resolveChats<TStep extends ChatRef>(
  steps: TStep[],
  projects: PlannerProject[],
  allChatNames: string[],
): {steps: TStep[]; newChats: NewChat[]} {
  const taken = new Set(allChatNames);
  const createdNames = new Map<string, string>();
  const newChats: NewChat[] = [];

  const resolveName = ({projectId, chatName}: ChatRef): string => {
    const project = projects.find(p => p.projectId === projectId);
    if (!project) throw new PlannerError('O Claude usou um projeto que não foi selecionado');
    if (project.chatNames.includes(chatName)) return chatName;

    const base = sanitizeName(String(chatName ?? ''));
    if (!base) throw new PlannerError('O Claude gerou um chat sem nome');
    const identity = JSON.stringify([projectId, base]);
    const known = createdNames.get(identity);
    if (known) return known;

    const name = uniqueName(base, taken);
    taken.add(name);
    createdNames.set(identity, name);
    newChats.push({chatName: name, projectId});
    return name;
  };

  return {steps: steps.map(step => ({...step, chatName: resolveName(step)})), newChats};
}
