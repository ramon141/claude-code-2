import {Prompt, PromptStatus} from '../models';

export type CreatePromptBody = Omit<
  Prompt,
  | 'id'
  | 'status'
  | 'retryCount'
  | 'output'
  | 'createdAt'
  | 'lastExecuted'
  | 'rateLimitedAt'
  | 'resetTime'
  | 'contextFiles'
  | 'isSessionStart'
> & {status?: 'draft' | 'queued'; contextFiles?: string[]; chatName?: string | null; sessionId?: string | null; waitForPromptId?: number | null; useWaitResponse?: boolean};

export type PatchPromptBody = {
  status?: PromptStatus;
  content?: string;
  retryCount?: number;
  lastExecuted?: string;
  rateLimitedAt?: string;
  resetTime?: string;
  isSessionStart?: boolean;
  output?: string;
  sessionId?: string | null;
  waitForPromptId?: number | null;
  useWaitResponse?: boolean;
};
