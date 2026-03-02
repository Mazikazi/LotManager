import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { safeJsonParse } from './validation';
import logger from './logger';

const DEFAULT_FIELDS = [
  { id: 'plate_number', label: 'Plate Number', enabled: true, required: false },
  { id: 'model_name', label: 'Model Name', enabled: true, required: false },
  { id: 'year', label: 'Year', enabled: true, required: false },
  { id: 'ownership', label: 'Ownership', enabled: true, required: false },
  { id: 'loan', label: 'Loan', enabled: true, required: false },
  { id: 'purchase_price', label: 'Purchase Price', enabled: true, required: false },
];

export const useCustomFields = () => {
  const [fields, setFields] = useState(DEFAULT_FIELDS);
  const [customFields, setCustomFields] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadFields = async () => {
    try {
      const savedFields = await AsyncStorage.getItem('field_settings');
      if (savedFields) {
        const parsed = safeJsonParse(savedFields, null);
        if (Array.isArray(parsed)) {
          setFields(parsed);
        } else {
          logger.warn('Invalid field_settings data, using defaults');
        }
      }

      const savedCustomFields = await AsyncStorage.getItem('custom_fields');
      if (savedCustomFields) {
        const parsed = safeJsonParse(savedCustomFields, null);
        if (Array.isArray(parsed)) {
          setCustomFields(parsed);
        } else {
          logger.warn('Invalid custom_fields data, using defaults');
        }
      }
    } catch (error) {
      logger.error('Error loading fields:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFields();
  }, []);

  const getEnabledFields = () => {
    return fields.filter(f => f.enabled);
  };

  const getAllFields = () => {
    return [...fields.filter(f => f.enabled), ...customFields.filter(f => f.enabled)];
  };

  return {
    fields,
    customFields,
    loading,
    getEnabledFields,
    getAllFields,
    reload: loadFields,
  };
};