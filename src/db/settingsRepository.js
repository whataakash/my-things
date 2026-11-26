import { getDatabase } from './database';

export const DEFAULT_SETTINGS = {
  notificationsEnabled: true,
  remind30Days: true,
  remind7Days: true,
  remind1Day: true,
  storageDirectoryUri: '',
  themeMode: 'light',
  userName: '',
  onboardingCompleted: false,
};

export async function getSettings() {
  const db = await getDatabase();
  const rows = await db.getAllAsync('SELECT key, value FROM settings');
  const saved = {};
  for (const row of rows) {
    if (typeof DEFAULT_SETTINGS[row.key] === 'boolean') {
      saved[row.key] = row.value === 'true';
    } else {
      saved[row.key] = row.value;
    }
  }
  return { ...DEFAULT_SETTINGS, ...saved };
}

export async function saveSettings(nextSettings) {
  const db = await getDatabase();
  for (const [key, value] of Object.entries(nextSettings)) {
    const strValue =
      typeof DEFAULT_SETTINGS[key] === 'boolean'
        ? String(Boolean(value))
        : String(value ?? '');
    await db.runAsync(
      'INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)',
      [key, strValue]
    );
  }
}
