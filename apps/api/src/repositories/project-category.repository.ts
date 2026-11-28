import {inject} from '@loopback/core';
import {DefaultCrudRepository} from '@loopback/repository';
import {SqliteDataSource} from '../datasources';
import {ProjectCategory, ProjectCategoryRelations} from '../models';

export class ProjectCategoryRepository extends DefaultCrudRepository<
  ProjectCategory,
  typeof ProjectCategory.prototype.id,
  ProjectCategoryRelations
> {
  constructor(@inject('datasources.sqlite') dataSource: SqliteDataSource) {
    super(ProjectCategory, dataSource);
  }
}
