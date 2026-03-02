import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { safeJsonParse } from './validation';
import logger from './logger';

const SETTINGS_KEY = '@car_inventory_settings';

const defaultSettings = {
  currency: '₹',
  currencyCode: 'INR',
  locale: 'en-IN',
  hapticFeedback: true,
  animationsEnabled: true,
};

const SettingsContext = createContext({
  settings: defaultSettings,
  updateSettings: () => { },
  resetSettings: () => { },
});

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};

export const SettingsProvider = ({ children }) => {
  const [settings, setSettings] = useState(defaultSettings);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const saved = await AsyncStorage.getItem(SETTINGS_KEY);
        if (saved) {
          const parsed = safeJsonParse(saved, null);
          if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
            // Only merge keys that exist in defaultSettings (type-guard)
            const sanitised = {};
            for (const key of Object.keys(defaultSettings)) {
              if (key in parsed) {
                sanitised[key] = parsed[key];
              }
            }
            setSettings({ ...defaultSettings, ...sanitised });
          } else {
            logger.warn('Invalid settings data, using defaults');
          }
        }
      } catch (error) {
        logger.error('Error loading settings:', error);
      } finally {
        setIsLoading(false);
      }
    };
    loadSettings();
  }, []);

  const updateSettings = useCallback(async (newSettings) => {
    try {
      const updated = { ...settings, ...newSettings };
      await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(updated));
      setSettings(updated);
    } catch (error) {
      logger.error('Error saving settings:', error);
    }
  }, [settings]);

  const resetSettings = useCallback(async () => {
    try {
      await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(defaultSettings));
      setSettings(defaultSettings);
    } catch (error) {
      logger.error('Error resetting settings:', error);
    }
  }, []);

  const value = useMemo(() => ({
    settings,
    updateSettings,
    resetSettings,
    isLoading,
  }), [settings, updateSettings, resetSettings, isLoading]);

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  );
};

export default SettingsContext;

// Currency options for settings UI
export const CURRENCY_OPTIONS = [
  { code: 'INR', symbol: '₹', name: 'Indian Rupee', locale: 'en-IN' },
  { code: 'USD', symbol: '$', name: 'US Dollar', locale: 'en-US' },
  { code: 'EUR', symbol: '€', name: 'Euro', locale: 'de-DE' },
  { code: 'GBP', symbol: '£', name: 'British Pound', locale: 'en-GB' },
  { code: 'AED', symbol: 'د.إ', name: 'UAE Dirham', locale: 'ar-AE' },
  { code: 'SAR', symbol: '﷼', name: 'Saudi Riyal', locale: 'ar-SA' },
];