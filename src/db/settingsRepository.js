import { getDatabase } from './database';

export const DEFAULT_SETTINGS = {
  notificationsEnabled: true,
  remind30Days: true,
  remind7Days: true,
  remind1Day: true,
};

export async function getSettings() {
  const db = await getDatabase();
  const rows = await db.getAllAsync('SELECT key, value FROM settings');
  const saved = {};
  for (const row of rows) {
    saved[row.key] = row.value === 'true';
  }
  return { ...DEFAULT_SETTINGS, ...saved };
}

export async function saveSettings(nextSettings) {
  const db = await getDatabase();
  for (const [key, value] of Object.entries(nextSettings)) {
    await db.runAsync(
      'INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)',
      [key, String(Boolean(value))]
    );
  }
}
