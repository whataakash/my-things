import { createContext, useContext, useState } from 'react';
import { saveSettings } from '../db/settingsRepository';
import { darkColors, lightColors } from './theme';

const ThemeContext = createContext({
  themeMode: 'light',
  colors: lightColors,
  setThemeMode: () => {},
});

export function ThemeProvider({ initialMode = 'light', children }) {
  const [themeMode, setMode] = useState(initialMode === 'dark' ? 'dark' : 'light');

  async function setThemeMode(mode) {
    const next = mode === 'dark' ? 'dark' : 'light';
    setMode(next);
    await saveSettings({ themeMode: next });
  }

  const colors = themeMode === 'dark' ? darkColors : lightColors;

  return (
    <ThemeContext.Provider value={{ themeMode, colors, setThemeMode }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
