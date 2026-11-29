import {inject} from '@loopback/core';
import {DefaultCrudRepository} from '@loopback/repository';
import {SqliteDataSource} from '../datasources';
import {ClaudeCodeApiKey, ClaudeCodeApiKeyRelations} from '../models';

export class ClaudeCodeApiKeyRepository extends DefaultCrudRepository<
  ClaudeCodeApiKey,
  typeof ClaudeCodeApiKey.prototype.id,
  ClaudeCodeApiKeyRelations
> {
  constructor(
    @inject('datasources.sqlite') dataSource: SqliteDataSource,
  ) {
    super(ClaudeCodeApiKey, dataSource);
  }

  // Só uma conta fica ativa por vez.
  async activateOnly(id: number): Promise<void> {
    const active = await this.find({where: {isActive: true}});
    await Promise.all(active.filter(k => k.id !== id).map(k => this.updateById(k.id, {isActive: false})));
    await this.updateById(id, {isActive: true, updatedAt: new Date().toISOString()});
  }
}
