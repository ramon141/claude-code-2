import type {SchemaObject} from '@loopback/rest';
import {PlannerProject} from './pipeline.types';

export const MAX_PIPELINE_STEPS = 20;
const RESPONSE_PLACEHOLDER = '{{resposta}}';
const NO_CHATS = 'nenhum';

export const PLAN_JSON_SCHEMA: SchemaObject = {
  type: 'object',
  required: ['steps'],
  properties: {
    steps: {
      type: 'array',
      minItems: 1,
      maxItems: MAX_PIPELINE_STEPS,
      items: {
        type: 'object',
        required: ['key', 'projectId', 'chatName', 'content', 'dependsOn', 'useWaitResponse'],
        properties: {
          key: {type: 'string'},
          projectId: {type: 'number'},
          chatName: {type: 'string'},
          content: {type: 'string'},
          dependsOn: {anyOf: [{type: 'string'}, {type: 'null'}]},
          useWaitResponse: {type: 'boolean'},
        },
      },
    },
  },
};

function describeProject(project: PlannerProject): string {
  const chats = project.chatNames.map(name => JSON.stringify(name)).join(', ') || NO_CHATS;
  return `- projectId: ${project.projectId} | nome: ${project.projectName} | diretório: ${project.workingDirectory} | chats existentes: ${chats}`;
}

export function buildPlannerPrompt(goal: string, projects: PlannerProject[]): string {
  return [
    'Você planeja pipelines de prompts que serão executados depois pelo Claude Code.',
    'Não execute o objetivo; apenas divida-o em passos.',
    '',
    'Projetos disponíveis:',
    ...projects.map(describeProject),
    '',
    'Regras:',
    `- No máximo ${MAX_PIPELINE_STEPS} passos, em ordem de execução.`,
    '- "key" é único. "projectId" é um dos projetos disponíveis.',
    '- Cada chat é uma conversa do Claude Code dentro de um projeto.',
    '- "chatName": reutilize um chat existente do projeto quando o assunto combinar; senão invente um nome curto e descritivo para criar um chat novo.',
    '- "content" é um prompt completo e autossuficiente, no idioma do objetivo.',
    '- Passos do mesmo chat já rodam em sequência e compartilham contexto: use "dependsOn": null entre eles.',
    '- "dependsOn" é a "key" de um passo ANTERIOR de OUTRO chat, ou null.',
    `- Se o passo precisa da resposta da dependência, use "useWaitResponse": true e escreva ${RESPONSE_PLACEHOLDER} onde ela entra.`,
    '',
    'Objetivo:',
    goal,
  ].join('\n');
}
