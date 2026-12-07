import {SqliteDataSource} from '../datasources';

// O boot só roda migrateSchema em banco novo (ver ensureSchema em index.ts).
// Mudanças de schema em bancos existentes são aplicadas aqui, de forma idempotente.

type TableInfoRow = {name: string};

const CREATE_PROJECT_CATEGORIES_SQL =
  'CREATE TABLE IF NOT EXISTS "project_categories" (' +
  '"id" INTEGER NOT NULL PRIMARY KEY,"name" TEXT NOT NULL,"color" TEXT NOT NULL,"created_at" INTEGER)';

const PROJECTS_TABLE = 'projects';
const CATEGORY_ID_COLUMN = 'category_id';
const CHAT_SESSIONS_TABLE = 'chat_sessions';
const TERMINAL_SYNCED_AT_COLUMN = 'terminal_synced_at';
const IS_AUTO_NAME_COLUMN = 'is_auto_name';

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

async function addTerminalSyncColumn(ds: SqliteDataSource): Promise<void> {
  if (!(await hasColumn(ds, CHAT_SESSIONS_TABLE, TERMINAL_SYNCED_AT_COLUMN))) {
    await ds.execute(`ALTER TABLE "${CHAT_SESSIONS_TABLE}" ADD COLUMN "${TERMINAL_SYNCED_AT_COLUMN}" TEXT`);
  }
}

async function addAutoNameColumn(ds: SqliteDataSource): Promise<void> {
  if (!(await hasColumn(ds, CHAT_SESSIONS_TABLE, IS_AUTO_NAME_COLUMN))) {
    await ds.execute(`ALTER TABLE "${CHAT_SESSIONS_TABLE}" ADD COLUMN "${IS_AUTO_NAME_COLUMN}" INTEGER DEFAULT 0`);
  }
}

export async function applySchemaPatches(ds: SqliteDataSource): Promise<void> {
  await addProjectCategories(ds);
  await addTerminalSyncColumn(ds);
  await addAutoNameColumn(ds);
}
