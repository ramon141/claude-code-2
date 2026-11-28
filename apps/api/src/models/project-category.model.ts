import {Entity, model, property} from '@loopback/repository';

@model({
  settings: {
    sqlite3: {table: 'project_categories'},
  },
})
export class ProjectCategory extends Entity {
  @property({
    type: 'number',
    id: true,
    generated: true,
    sqlite3: {columnName: 'id'},
  })
  id: number;

  @property({
    type: 'string',
    required: true,
    sqlite3: {columnName: 'name'},
  })
  name: string;

  @property({
    type: 'string',
    required: true,
    sqlite3: {columnName: 'color'},
  })
  color: string;

  @property({
    type: 'date',
    defaultFn: 'now',
    sqlite3: {columnName: 'created_at'},
  })
  createdAt: string;

  constructor(data?: Partial<ProjectCategory>) {
    super(data);
  }
}

export interface ProjectCategoryRelations {}
export type ProjectCategoryWithRelations = ProjectCategory & ProjectCategoryRelations;
