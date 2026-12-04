import type {AskedQuestion, QuestionReply} from './question.types';

const QUESTION_PREFIX = '> **Pergunta:** ';
const ANSWER_PREFIX = '> **Sua resposta:** ';
const SKIPPED_ANSWER = '_pergunta ignorada_';
const QUOTE_LINE_BREAK = '\n>\n';
const BLOCK_SEPARATOR = '\n\n';
const LINE_BREAKS = /\s*\n\s*/g;

function toSingleLine(text: string): string {
  return text.replace(LINE_BREAKS, ' ').trim();
}

function formatQuestion({question}: AskedQuestion, reply: QuestionReply): string {
  const answer = reply.skipped ? '' : toSingleLine(reply.answers[question] ?? '');
  return `${QUESTION_PREFIX}${toSingleLine(question)}${QUOTE_LINE_BREAK}${ANSWER_PREFIX}${answer || SKIPPED_ANSWER}`;
}

// Markdown que deixa a pergunta do Claude e a resposta do usuário gravadas na saída do prompt.
export function formatQuestionRecord(questions: AskedQuestion[], reply: QuestionReply): string {
  return questions.map(item => `${formatQuestion(item, reply)}${BLOCK_SEPARATOR}`).join('');
}
