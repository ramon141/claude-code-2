export type QuestionOption = {
  label: string;
  description: string;
  preview?: string;
};

export type AskedQuestion = {
  question: string;
  header: string;
  options: QuestionOption[];
  multiSelect: boolean;
};

// Pergunta feita pelo Claude (ferramenta AskUserQuestion) aguardando resposta na UI.
export type PendingQuestion = {
  promptId: string;
  questionId: string;
  questions: AskedQuestion[];
  askedAt: string;
};

// answers: texto da pergunta -> rótulo escolhido (multi-seleção separada por vírgula).
export type QuestionReply = {
  skipped: boolean;
  answers: Record<string, string>;
};

export const SKIPPED_REPLY: QuestionReply = {skipped: true, answers: {}};
