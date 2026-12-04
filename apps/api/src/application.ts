import {BootMixin} from '@loopback/boot';
import {ApplicationConfig, BindingScope} from '@loopback/core';
import {RepositoryMixin} from '@loopback/repository';
import {RestApplication, RestBindings} from '@loopback/rest';
import {
  RestExplorerBindings,
  RestExplorerComponent,
} from '@loopback/rest-explorer';
import {ServiceMixin} from '@loopback/service-proxy';
import path from 'path';
import {securityHeadersMiddleware} from './middleware/security-headers.middleware';
import {apiAuthMiddleware} from './middleware/api-auth.middleware';
import {MySequence} from './sequence';
import {NotificationService, NOTIFICATION_SERVICE} from './services/notification.service';
import {RateLimiterService, RATE_LIMITER_BINDING} from './services/rate-limiter.service';
import {EvolutionService, EVOLUTION_SERVICE} from './services/evolution.service';
import {QueueService} from './services/queue.service';
import {CLAUDE_MODELS_SERVICE, ClaudeModelsService} from './services/claude-models.service';
import {CLAUDE_CAPABILITIES_SERVICE, ClaudeCapabilitiesService} from './services/claude-capabilities.service';
import {TRANSCRIPTION_SERVICE, TranscriptionService} from './services/transcription.service';
import {MAX_AUDIO_BASE64_LENGTH} from './transcription/transcription.constants';

export {ApplicationConfig};

export class ClaudeCodeApiApplication extends BootMixin(
  ServiceMixin(RepositoryMixin(RestApplication)),
) {
  constructor(options: ApplicationConfig = {}) {
    super(options);

    this.sequence(MySequence);

    this.middleware(securityHeadersMiddleware);
    this.middleware(apiAuthMiddleware);

    this.static('/', path.join(__dirname, '../public'));

    if (process.env.NODE_ENV !== 'production') {
      this.configure(RestExplorerBindings.COMPONENT).to({
        path: '/explorer',
      });
      this.component(RestExplorerComponent);
    }

    this.bind(NOTIFICATION_SERVICE).toClass(NotificationService);
    this.bind(RATE_LIMITER_BINDING).toClass(RateLimiterService).inScope(BindingScope.SINGLETON);
    this.bind(CLAUDE_MODELS_SERVICE).toClass(ClaudeModelsService).inScope(BindingScope.SINGLETON);
    this.bind(CLAUDE_CAPABILITIES_SERVICE).toClass(ClaudeCapabilitiesService).inScope(BindingScope.SINGLETON);
    this.bind(EVOLUTION_SERVICE).toClass(EvolutionService).inScope(BindingScope.SINGLETON);
    this.bind(TRANSCRIPTION_SERVICE).toClass(TranscriptionService).inScope(BindingScope.SINGLETON);
    this.bind(RestBindings.REQUEST_BODY_PARSER_OPTIONS).to({text: {limit: MAX_AUDIO_BASE64_LENGTH}});
    this.lifeCycleObserver(QueueService);

    this.projectRoot = __dirname;
    this.bootOptions = {
      controllers: {
        dirs: ['controllers'],
        extensions: ['.controller.js'],
        nested: true,
      },
    };
  }
}
