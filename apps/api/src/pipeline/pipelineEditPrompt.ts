import type {SchemaObject} from '@loopback/rest';
import {Prompt} from '../models';
import {PipelineContext} from './pipelineEdit.types';

export const MAX_EDIT_STEPS = 50;

export const EDIT_JSON_SCHEMA: SchemaObject = {
  type: 'object',
  required: ['summary', 'steps'],
  properties: {
    summary: {type: 'string'},
    steps: {
      type: 'array',
      maxItems: MAX_EDIT_STEPS,
      items: {
        type: 'object',
        required: ['key', 'id', 'projectId', 'chatName', 'content', 'dependsOn', 'useWaitResponse'],
        properties: {
          key: {type: 'string'},
          id: {anyOf: [{type: 'number'}, {type: 'null'}]},
          projectId: {type: 'number'},
          chatName: {type: 'string'},
          content: {anyOf: [{type: 'string'}, {type: 'null'}]},
          dependsOn: {anyOf: [{type: 'string'}, {type: 'null'}]},
          useWaitResponse: {type: 'boolean'},
        },
      },
    },
  },
};

function describePrompt(prompt: Prompt, context: PipelineContext): string {
  return JSON.stringify({
    id: prompt.id,
    projectId: context.projectIdByChat.get(prompt.chatName ?? ''),
    chatName: prompt.chatName,
    status: prompt.status,
    dependsOn: prompt.waitForPromptId ? String(prompt.waitForPromptId) : null,
    useWaitResponse: Boolean(prompt.useWaitResponse),
    content: prompt.content,
  });
}

export function buildEditPrompt(instruction: string, context: PipelineContext): string {
  return [
    'Você edita um pipeline de prompts que serão executados depois pelo Claude Code.',
    'Não execute os prompts; apenas aplique o pedido ao pipeline.',
    'A lista abaixo é o estado real: propostas anteriores desta conversa podem não ter sido aplicadas.',
    '',
    'Projetos disponíveis:',
    ...context.projects.map(p => `- projectId: ${p.projectId} | nome: ${p.projectName} | chats: ${p.chatNames.join(', ')}`),
    '',
    'Rascunhos atuais, em ordem de execução (editáveis):',
    ...context.drafts.map(p => describePrompt(p, context)),
    '',
    'Prompts já enviados (não podem mudar nem aparecer em "steps"; podem ser dependência):',
    ...context.locked.map(p => describePrompt(p, context)),
    '',
    'Como responder:',
    '- "steps" é a lista COMPLETA dos rascunhos depois da edição, na ordem de execução. Rascunho omitido será APAGADO.',
    '- Rascunho mantido: "id" atual e "key" igual ao id em texto. "content": null se o texto não muda.',
    '- Rascunho novo: "id": null, "key" única, "content" completo e autossuficiente.',
    '- Mantenha "dependsOn" e "useWaitResponse" atuais, salvo se o pedido exigir mudança.',
    '- "dependsOn" é a "key" de um passo ANTERIOR, o id de um prompt já enviado, ou null.',
    '- Passos do mesmo chat já rodam em sequência. "{{resposta}}" marca onde entra a resposta da dependência.',
    '- Não altere o que o pedido não menciona.',
    `- No máximo ${MAX_EDIT_STEPS} passos.`,
    '- "summary": uma ou duas frases, no idioma do pedido, explicando o que mudou.',
    '',
    'Pedido:',
    instruction,
  ].join('\n');
}
