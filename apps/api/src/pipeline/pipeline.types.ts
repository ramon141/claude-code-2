export type PlannerProject = {
  projectId: number;
  projectName: string;
  workingDirectory: string;
  chatNames: string[];
};

export type PipelineStep = {
  key: string;
  projectId: number;
  chatName: string;
  content: string;
  dependsOn: string | null;
  useWaitResponse: boolean;
};

export type PipelinePlan = {
  steps: PipelineStep[];
};

export type NewChat = {
  chatName: string;
  projectId: number;
};

export type ResolvedPlan = {
  steps: PipelineStep[];
  newChats: NewChat[];
};

export class PlannerError extends Error {}
