import {SqliteDataSource} from '../datasources';

// O boot só roda migrateSchema em banco novo (ver ensureSchema em index.ts).
// Mudanças de schema em bancos existentes são aplicadas aqui, de forma idempotente.

type TableInfoRow = {name: string};

const CREATE_PROJECT_CATEGORIES_SQL =
  'CREATE TABLE IF NOT EXISTS "project_categories" (' +
  '"id" INTEGER NOT NULL PRIMARY KEY,"name" TEXT NOT NULL,"color" TEXT NOT NULL,"created_at" INTEGER)';

const PROJECTS_TABLE = 'projects';
const CATEGORY_ID_COLUMN = 'category_id';

async function hasColumn(ds: SqliteDataSource, table: string, column: string): Promise<boolean> {
  const rows = (await ds.execute(`PRAGMA table_info("${table}")`)) as TableInfoRow[];
  return rows.some(r => r.name === column);
}

async function addProjectCategories(ds: SqliteDataSource): Promise<void> {
  await ds.execute(CREATE_PROJECT_CATEGORIES_SQL);
  if (!(await hasColumn(ds, PROJECTS_TABLE, CATEGORY_ID_COLUMN))) {
    await ds.execute(`ALTER TABLE "${PROJECTS_TABLE}" ADD COLUMN "${CATEGORY_ID_COLUMN}" INTEGER`);
  }
}

export async function applySchemaPatches(ds: SqliteDataSource): Promise<void> {
  await addProjectCategories(ds);
}
