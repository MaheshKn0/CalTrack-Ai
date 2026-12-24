import * as SQLite from 'expo-sqlite';

/**
 * Ordered schema migrations. Never edit an existing entry; append a new one.
 * The index + 1 is stored in PRAGMA user_version.
 */
const MIGRATIONS: string[] = [
  `
  CREATE TABLE IF NOT EXISTS diary_entries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT NOT NULL,
    meal TEXT NOT NULL,
    name TEXT NOT NULL,
    brand TEXT,
    food_id TEXT,
    source TEXT NOT NULL,
    is_estimate INTEGER NOT NULL DEFAULT 0,
    quantity REAL NOT NULL,
    unit TEXT NOT NULL,
    grams REAL NOT NULL,
    kcal100 REAL NOT NULL,
    protein100 REAL NOT NULL,
    carbs100 REAL NOT NULL,
    fat100 REAL NOT NULL,
    fiber100 REAL NOT NULL,
    sugar100 REAL,
    sodium100 REAL,
    units_json TEXT NOT NULL DEFAULT '[]',
    liquid INTEGER NOT NULL DEFAULT 0,
    density REAL,
    created_at TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_diary_date ON diary_entries(date);

  CREATE TABLE IF NOT EXISTS custom_foods (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    brand TEXT,
    barcode TEXT,
    source TEXT NOT NULL,
    kcal100 REAL NOT NULL,
    protein100 REAL NOT NULL,
    carbs100 REAL NOT NULL,
    fat100 REAL NOT NULL,
    fiber100 REAL NOT NULL,
    sugar100 REAL,
    sodium100 REAL,
    units_json TEXT NOT NULL DEFAULT '[]',
    default_unit TEXT NOT NULL DEFAULT 'g',
    default_quantity REAL NOT NULL DEFAULT 100,
    liquid INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
  CREATE UNIQUE INDEX IF NOT EXISTS idx_custom_foods_barcode ON custom_foods(barcode) WHERE barcode IS NOT NULL;

  CREATE TABLE IF NOT EXISTS daily_activity (
    date TEXT PRIMARY KEY,
    steps INTEGER NOT NULL DEFAULT 0,
    water_ml INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS weight_logs (
    date TEXT PRIMARY KEY,
    weight_kg REAL NOT NULL,
    created_at TEXT NOT NULL
  );
  `,
];

let database: SQLite.SQLiteDatabase | null = null;

function migrate(db: SQLite.SQLiteDatabase) {
  db.execSync('PRAGMA journal_mode = WAL;');
  const current = db.getFirstSync<{ user_version: number }>('PRAGMA user_version')?.user_version ?? 0;
  for (let version = current; version < MIGRATIONS.length; version++) {
    db.withTransactionSync(() => {
      db.execSync(MIGRATIONS[version] as string);
      db.execSync(`PRAGMA user_version = ${version + 1}`);
    });
  }
}

/** Opens the database on first use and applies pending migrations. */
export function getDb(): SQLite.SQLiteDatabase {
  if (!database) {
    database = SQLite.openDatabaseSync('caltrackai.db');
    migrate(database);
  }
  return database;
}
