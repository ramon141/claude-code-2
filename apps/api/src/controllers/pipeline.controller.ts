import {inject} from '@loopback/core';
import {repository} from '@loopback/repository';
import {HttpErrors, post, requestBody, response} from '@loopback/rest';
import {readConfig} from '../config/app-config';
import {runPlanner} from '../pipeline/claudePlanner';
import {PlannerError, PlannerProject} from '../pipeline/pipeline.types';
import {createDrafts} from '../pipeline/pipelineDrafts';
import {normalizePlan} from '../pipeline/pipelinePlan';
import {buildPlannerPrompt} from '../pipeline/pipelinePrompt';
import {ChatSession} from '../models';
import {ChatSessionRepository, ProjectRepository, PromptRepository} from '../repositories';
import {QueueService, QUEUE_SERVICE_KEY} from '../services/queue.service';
import {jsonBody, okSpec, OK} from './controller.helpers';
import {
  GeneratePipelineBody,
  GeneratePipelineResponse,
  generatePipelineBodySchema,
  generatePipelineResponseSchema,
} from './pipeline.schemas';

const GENERIC_FAILURE_MESSAGE = 'Não foi possível gerar o pipeline';

export class PipelineController {
  constructor(
    @repository(PromptRepository) private promptRepo: PromptRepository,
    @repository(ChatSessionRepository) private chatSessionRepo: ChatSessionRepository,
    @repository(ProjectRepository) private projectRepo: ProjectRepository,
    @inject(QUEUE_SERVICE_KEY) private queueService: QueueService,
  ) {}

  @post('/prompts/generate-pipeline')
  @response(OK, okSpec('Rascunhos gerados pelo Claude', generatePipelineResponseSchema))
  async generate(
    @requestBody(jsonBody(generatePipelineBodySchema)) body: GeneratePipelineBody,
  ): Promise<GeneratePipelineResponse> {
    try {
      const sessions = await this.chatSessionRepo.find();
      const projects = await this.loadProjects(body.projectIds, sessions);
      const {token} = await this.queueService.getClaudeCredentials();
      const plan = await runPlanner(buildPlannerPrompt(body.goal.trim(), projects), {
        claudeCommand: readConfig().claudeCommand,
        oauthToken: token,
      });
      const resolved = normalizePlan(plan, projects, sessions.map(s => s.chatName));
      const repos = {prompts: this.promptRepo, chatSessions: this.chatSessionRepo};
      const promptIds = await createDrafts(repos, resolved, projects);
      return {promptIds, createdChats: resolved.newChats.map(c => c.chatName)};
    } catch (error) {
      if (error instanceof HttpErrors.HttpError) throw error;
      const message = error instanceof Error ? error.message : GENERIC_FAILURE_MESSAGE;
      console.error(`[pipeline] ${message}`);
      throw new HttpErrors.UnprocessableEntity(error instanceof PlannerError ? message : `${GENERIC_FAILURE_MESSAGE}: ${message}`);
    }
  }

  private async loadProjects(projectIds: number[], sessions: ChatSession[]): Promise<PlannerProject[]> {
    const projects = await this.projectRepo.find({where: {id: {inq: projectIds}}});
    if (projects.length !== new Set(projectIds).size) {
      throw new HttpErrors.UnprocessableEntity('Um dos projetos selecionados não existe mais');
    }
    return projects.map(project => ({
      projectId: project.id,
      projectName: project.name,
      workingDirectory: project.workDir,
      chatNames: sessions.filter(s => s.projectId === project.id).map(s => s.chatName),
    }));
  }
}
