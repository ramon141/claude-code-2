import {inject} from '@loopback/core';
import {HttpErrors, get, param, post, requestBody, response} from '@loopback/rest';
import {QUEUE_SERVICE_KEY, QueueService} from '../services/queue.service';
import {OK, jsonBody, okSpec} from './controller.helpers';
import {
  pendingQuestionListSchema,
  questionAnswerBodySchema,
  questionAnswerResultSchema,
} from './queue-questions.schemas';
import type {PendingQuestionList, QuestionAnswerBody, QuestionAnswerResult} from './queue-questions.schemas';

const QUESTION_NOT_OPEN_MESSAGE = 'Não há pergunta aberta para este prompt (ela já foi respondida ou a execução terminou)';
const ANSWERS_REQUIRED_MESSAGE = 'Informe ao menos uma resposta ou marque a pergunta como pulada';

export class QueueQuestionsController {
  constructor(@inject(QUEUE_SERVICE_KEY) private queueService: QueueService) {}

  @get('/queue/questions')
  @response(OK, okSpec('Perguntas do Claude aguardando resposta', pendingQuestionListSchema))
  async list(): Promise<PendingQuestionList> {
    return this.queueService.listPendingQuestions();
  }

  @post('/queue/questions/{promptId}/answer')
  @response(OK, okSpec('Resposta entregue ao Claude', questionAnswerResultSchema))
  async answer(
    @param.path.string('promptId') promptId: string,
    @requestBody(jsonBody(questionAnswerBodySchema)) body: QuestionAnswerBody,
  ): Promise<QuestionAnswerResult> {
    if (!body.skipped && Object.keys(body.answers).length === 0) {
      throw new HttpErrors.UnprocessableEntity(ANSWERS_REQUIRED_MESSAGE);
    }
    const delivered = this.queueService.answerQuestion(promptId, body.questionId, {
      skipped: body.skipped,
      answers: body.skipped ? {} : body.answers,
    });
    if (!delivered) throw new HttpErrors.NotFound(QUESTION_NOT_OPEN_MESSAGE);
    return {success: true};
  }
}
