import {Prompt} from '../models';
import {NewChat, PlannerProject} from './pipeline.types';

export type EditStep = {
  key: string;
  id: number | null;
  projectId: number;
  chatName: string;
  content: string | null;
  dependsOn: string | null;
  useWaitResponse: boolean;
};

export type EditPlan = {
  summary: string;
  steps: EditStep[];
};

export type PipelineContext = {
  drafts: Prompt[];
  // Na fila, em execução ou em limite: não mudam, mas podem ser dependência.
  locked: Prompt[];
  projects: PlannerProject[];
  allChatNames: string[];
  projectIdByChat: Map<string, number>;
};

export type ResolvedEdit = {
  steps: EditStep[];
  newChats: NewChat[];
};

export type ChangeKind = 'add' | 'update' | 'remove' | 'relink' | 'move';

export type PipelineChange = {
  kind: ChangeKind;
  title: string;
  content: string | null;
};
