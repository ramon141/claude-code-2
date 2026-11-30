import {inject} from '@loopback/core';
import {SchemaObject, get, response} from '@loopback/rest';
import {CLAUDE_MODELS_SERVICE, ClaudeModelView, ClaudeModelsService} from '../services/claude-models.service';
import {OK, okSpec} from './controller.helpers';

const claudeModelListSchema: SchemaObject = {
  type: 'array',
  items: {
    type: 'object',
    title: 'ClaudeModel',
    required: ['id', 'label'],
    properties: {
      id: {type: 'string'},
      label: {type: 'string'},
    },
  },
};

export class ClaudeModelsController {
  constructor(@inject(CLAUDE_MODELS_SERVICE) private claudeModelsService: ClaudeModelsService) {}

  @get('/claude-models')
  @response(OK, okSpec('Modelos do Claude disponíveis para a conta', claudeModelListSchema))
  async list(): Promise<ClaudeModelView[]> {
    return this.claudeModelsService.list();
  }
}
