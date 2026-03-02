import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getTheme, lightTheme, darkTheme } from './theme';
import logger from './logger';

const THEME_KEY = '@car_inventory_theme';

const ThemeContext = createContext({
  theme: darkTheme,
  themeMode: 'dark',
  setThemeMode: () => { },
  isDark: true,
  toggleTheme: () => { },
});

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

export const ThemeProvider = ({ children }) => {
  const [themeMode, setThemeModeState] = useState('dark');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Load saved theme preference
    const loadTheme = async () => {
      try {
        const savedMode = await AsyncStorage.getItem(THEME_KEY);
        if (savedMode && ['light', 'dark'].includes(savedMode)) {
          setThemeModeState(savedMode);
        }
      } catch (error) {
        logger.error('Error loading theme:', error);
      } finally {
        setIsLoading(false);
      }
    };
    loadTheme();
  }, []);

  const setThemeMode = async (mode) => {
    try {
      await AsyncStorage.setItem(THEME_KEY, mode);
      setThemeModeState(mode);
    } catch (error) {
      logger.error('Error saving theme:', error);
    }
  };

  const toggleTheme = () => {
    setThemeMode(themeMode === 'dark' ? 'light' : 'dark');
  };

  const theme = useMemo(() => getTheme(themeMode), [themeMode]);
  const isDark = themeMode === 'dark';

  const value = useMemo(() => ({
    theme,
    themeMode,
    setThemeMode,
    isDark,
    toggleTheme,
    isLoading,
  }), [theme, themeMode, isDark, isLoading]);

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};

export default ThemeContext;