import {NewChat, PlannerError, PlannerProject} from './pipeline.types';

type ChatRef = {projectId: number; chatName: string};

const MAX_CHAT_NAME_LENGTH = 60;
// O nome vai na URL de /chat-sessions/{chatName}.
const UNSAFE_NAME_CHARS = /[\/\\?#%]+/g;
const FIRST_SUFFIX = 2;

function sanitizeName(name: string): string {
  return name.replace(UNSAFE_NAME_CHARS, ' ').trim().substring(0, MAX_CHAT_NAME_LENGTH).trim();
}

// chatName é único no app inteiro, não só dentro do projeto.
function uniqueName(base: string, taken: Set<string>): string {
  let candidate = base;
  for (let suffix = FIRST_SUFFIX; taken.has(candidate); suffix++) candidate = `${base} ${suffix}`;
  return candidate;
}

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
