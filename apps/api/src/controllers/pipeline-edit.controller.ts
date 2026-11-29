import {inject} from '@loopback/core';
import {repository} from '@loopback/repository';
import {HttpErrors, post, requestBody, response} from '@loopback/rest';
import {readConfig} from '../config/app-config';
import {runPlanner} from '../pipeline/claudePlanner';
import {loadPipelineContext} from '../pipeline/pipelineContext';
import {EditPlan, PipelineContext} from '../pipeline/pipelineEdit.types';
import {applyEdit} from '../pipeline/pipelineEditApply';
import {describeChanges} from '../pipeline/pipelineEditChanges';
import {normalizeEdit} from '../pipeline/pipelineEditPlan';
import {buildEditPrompt, EDIT_JSON_SCHEMA} from '../pipeline/pipelineEditPrompt';
import {toPipelineError} from '../pipeline/pipelineError';
import {findSessionFor, savePipelineSession, updateSessionPrompts} from '../pipeline/pipelineSession';
import {ChatSessionRepository, ProjectRepository, PromptContextFileRepository, PromptRepository} from '../repositories';
import {QueueService, QUEUE_SERVICE_KEY} from '../services/queue.service';
import {jsonBody, okSpec, OK} from './controller.helpers';
import {
  ApplyEditBody,
  ApplyEditResponse,
  applyEditBodySchema,
  applyEditResponseSchema,
  PlanEditBody,
  PlanEditResponse,
  planEditBodySchema,
  planEditResponseSchema,
} from './pipeline-edit.schemas';

const STALE_MESSAGE = 'Os rascunhos mudaram desde a proposta. Peça a edição novamente.';

export class PipelineEditController {
  constructor(
    @repository(PromptRepository) private promptRepo: PromptRepository,
    @repository(ChatSessionRepository) private chatSessionRepo: ChatSessionRepository,
    @repository(ProjectRepository) private projectRepo: ProjectRepository,
    @repository(PromptContextFileRepository) private contextFileRepo: PromptContextFileRepository,
    @inject(QUEUE_SERVICE_KEY) private queueService: QueueService,
  ) {}

  @post('/prompts/plan-edit')
  @response(OK, okSpec('Proposta de edição (nada é gravado)', planEditResponseSchema))
  async plan(@requestBody(jsonBody(planEditBodySchema)) body: PlanEditBody): Promise<PlanEditResponse> {
    try {
      const context = await this.loadContext();
      const draftIds = context.drafts.map(d => d.id);
      const resumeSessionId = findSessionFor(draftIds);
      const {token} = await this.queueService.getClaudeCredentials();
      const settings = {claudeCommand: readConfig().claudeCommand, oauthToken: token, resumeSessionId};
      const prompt = buildEditPrompt(body.instruction.trim(), context);
      const {plan, sessionId} = await runPlanner<EditPlan>(prompt, settings, EDIT_JSON_SCHEMA);
      savePipelineSession({sessionId, promptIds: draftIds});
      const edit = normalizeEdit(plan.steps, context);
      return {
        summary: plan.summary,
        draftIds,
        resumedSession: resumeSessionId !== null,
        steps: edit.steps,
        changes: describeChanges(edit, context),
      };
    } catch (error) {
      throw toPipelineError(error);
    }
  }

  @post('/prompts/apply-edit')
  @response(OK, okSpec('Edição aplicada aos rascunhos', applyEditResponseSchema))
  async apply(@requestBody(jsonBody(applyEditBodySchema)) body: ApplyEditBody): Promise<ApplyEditResponse> {
    try {
      const context = await this.loadContext();
      const currentIds = context.drafts.map(d => d.id);
      const unchanged = currentIds.length === body.draftIds.length && currentIds.every(id => body.draftIds.includes(id));
      if (!unchanged) throw new HttpErrors.UnprocessableEntity(STALE_MESSAGE);

      const edit = normalizeEdit(body.steps, context);
      const repos = {prompts: this.promptRepo, chatSessions: this.chatSessionRepo, contextFiles: this.contextFileRepo};
      await applyEdit(repos, edit, context);
      updateSessionPrompts(await this.loadContextDraftIds());
      return {createdChats: edit.newChats.map(c => c.chatName)};
    } catch (error) {
      throw toPipelineError(error);
    }
  }

  private async loadContextDraftIds(): Promise<number[]> {
    const drafts = await this.promptRepo.find({where: {status: 'draft'}});
    return drafts.map(d => d.id);
  }

  private loadContext(): Promise<PipelineContext> {
    return loadPipelineContext({prompts: this.promptRepo, chatSessions: this.chatSessionRepo, projects: this.projectRepo});
  }
}
