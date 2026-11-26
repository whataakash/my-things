import * as SQLite from 'expo-sqlite';

let dbPromise = null;

async function initDatabase() {
  const db = await SQLite.openDatabaseAsync('mythings.db');
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      brand TEXT,
      category TEXT,
      model_number TEXT,
      purchase_date TEXT,
      purchase_price REAL,
      warranty_months INTEGER,
      warranty_expiry_date TEXT,
      notes TEXT,
      invoice_uri TEXT,
      invoice_type TEXT,
      invoice_name TEXT,
      notification_ids TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `);
  return db;
}

export function getDatabase() {
  if (!dbPromise) {
    dbPromise = initDatabase();
  }
  return dbPromise;
}
