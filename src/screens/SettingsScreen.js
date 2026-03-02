import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Alert } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTheme } from '../utils/ThemeContext';
import { createShadow, spacing, radius } from '../utils/spacing';
import { safeJsonParse, sanitizeFieldName } from '../utils/validation';
import logger from '../utils/logger';
import GradientBackground from '../components/GradientBackground';

const DEFAULT_FIELDS = [
  { id: 'plate_number', label: 'Plate Number', enabled: true, required: false },
  { id: 'model_name', label: 'Model Name', enabled: true, required: false },
  { id: 'year', label: 'Year', enabled: true, required: false },
  { id: 'ownership', label: 'Ownership', enabled: true, required: false },
  { id: 'loan', label: 'Loan', enabled: true, required: false },
  { id: 'purchase_price', label: 'Purchase Price', enabled: true, required: false },
];

export default function SettingsScreen({ navigation }) {
  const { theme } = useTheme();
  const styles = createStyles(theme);

  const [fields, setFields] = useState(DEFAULT_FIELDS);
  const [customFields, setCustomFields] = useState([]);
  const [newFieldName, setNewFieldName] = useState('');
  const [showAddField, setShowAddField] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const savedFields = await AsyncStorage.getItem('custom_fields');
      if (savedFields) {
        const parsed = safeJsonParse(savedFields, null);
        if (Array.isArray(parsed)) {
          setCustomFields(parsed);
        } else {
          logger.warn('Invalid custom_fields data, ignoring');
        }
      }

      const fieldSettings = await AsyncStorage.getItem('field_settings');
      if (fieldSettings) {
        const parsed = safeJsonParse(fieldSettings, null);
        if (Array.isArray(parsed)) {
          setFields(parsed);
        } else {
          logger.warn('Invalid field_settings data, ignoring');
        }
      }
    } catch (error) {
      logger.error('Error loading settings:', error);
    }
  };

  const saveSettings = async () => {
    try {
      await AsyncStorage.setItem('field_settings', JSON.stringify(fields));
      await AsyncStorage.setItem('custom_fields', JSON.stringify(customFields));
      Alert.alert('Success', 'Settings saved successfully!');
    } catch (error) {
      logger.error('Error saving settings:', error);
      Alert.alert('Error', 'Failed to save settings. Please try again.');
    }
  };

  const toggleField = (fieldId) => {
    setFields(fields.map(field =>
      field.id === fieldId ? { ...field, enabled: !field.enabled } : field
    ));
  };

  const updateFieldLabel = (fieldId, newLabel) => {
    setFields(fields.map(field =>
      field.id === fieldId ? { ...field, label: newLabel } : field
    ));
  };

  const addCustomField = () => {
    const cleanName = sanitizeFieldName(newFieldName);
    if (!cleanName) {
      Alert.alert('Error', 'Please enter a valid field name');
      return;
    }

    const newField = {
      id: `custom_${Date.now()}`,
      label: cleanName,
      enabled: true,
      custom: true,
    };

    setCustomFields([...customFields, newField]);
    setNewFieldName('');
    setShowAddField(false);
    Alert.alert('Success', 'Custom field added!');
  };

  const removeCustomField = (fieldId) => {
    Alert.alert(
      'Remove Field',
      'Are you sure you want to remove this custom field?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => {
            setCustomFields(customFields.filter(f => f.id !== fieldId));
          }
        }
      ]
    );
  };

  const resetToDefaults = () => {
    Alert.alert(
      'Reset to Defaults',
      'This will reset all field settings to default. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => {
            setFields(DEFAULT_FIELDS);
            setCustomFields([]);
            Alert.alert('Success', 'Settings reset to defaults');
          }
        }
      ]
    );
  };

  return (
    <GradientBackground>
      <ScrollView style={styles.container}>
        <View style={styles.content}>
          <Text style={styles.title}>Field Settings</Text>
          <Text style={styles.subtitle}>Customize car data fields</Text>

          {/* Default Fields */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Default Fields</Text>
            {fields.map((field) => (
              <View key={field.id} style={styles.fieldCard}>
                <View style={styles.fieldHeader}>
                  <TouchableOpacity
                    style={[styles.toggleButton, field.enabled && styles.toggleButtonActive]}
                    onPress={() => toggleField(field.id)}
                  >
                    <MaterialCommunityIcons
                      name={field.enabled ? 'check' : 'circle-outline'}
                      size={16}
                      color={field.enabled ? '#FFFFFF' : theme.textSecondary}
                    />
                  </TouchableOpacity>
                  <Text style={styles.fieldLabel}>{field.label}</Text>
                </View>

                <TextInput
                  style={styles.fieldInput}
                  value={field.label}
                  onChangeText={(text) => updateFieldLabel(field.id, text)}
                  placeholder="Field label"
                  placeholderTextColor={theme.inputPlaceholder}
                />
              </View>
            ))}
          </View>

          {/* Custom Fields */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Custom Fields</Text>
              <TouchableOpacity
                style={styles.addFieldButton}
                onPress={() => setShowAddField(!showAddField)}
              >
                <Text style={styles.addFieldButtonText}>+ Add Field</Text>
              </TouchableOpacity>
            </View>

            {showAddField && (
              <View style={styles.addFieldCard}>
                <TextInput
                  style={styles.newFieldInput}
                  value={newFieldName}
                  onChangeText={setNewFieldName}
                  placeholder="Enter field name (e.g., Color, VIN, Mileage)"
                  placeholderTextColor={theme.inputPlaceholder}
                />
                <View style={styles.addFieldButtons}>
                  <TouchableOpacity
                    style={styles.cancelButton}
                    onPress={() => {
                      setShowAddField(false);
                      setNewFieldName('');
                    }}
                  >
                    <Text style={styles.cancelButtonText}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.confirmButton}
                    onPress={addCustomField}
                  >
                    <Text style={styles.confirmButtonText}>Add</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}

            {customFields.map((field) => (
              <View key={field.id} style={styles.fieldCard}>
                <View style={styles.fieldHeader}>
                  <Text style={styles.customBadge}>Custom</Text>
                  <Text style={styles.fieldLabel}>{field.label}</Text>
                  <TouchableOpacity
                    style={styles.removeButton}
                    onPress={() => removeCustomField(field.id)}
                  >
                    <MaterialCommunityIcons name="close" size={16} color="#FFFFFF" />
                  </TouchableOpacity>
                </View>
              </View>
            ))}

            {customFields.length === 0 && !showAddField && (
              <View style={styles.emptyCustomFields}>
                <Text style={styles.emptyText}>No custom fields added</Text>
              </View>
            )}
          </View>

          {/* Action Buttons */}
          <View style={styles.actionButtons}>
            <TouchableOpacity
              style={styles.resetButton}
              onPress={resetToDefaults}
            >
              <Text style={styles.resetButtonText}>Reset to Defaults</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.saveButton}
              onPress={saveSettings}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                <MaterialCommunityIcons name="content-save" size={18} color="#FFFFFF" />
                <Text style={styles.saveButtonText}>Save Settings</Text>
              </View>
            </TouchableOpacity>
          </View>

          <View style={styles.spacer} />
        </View>
      </ScrollView>
    </GradientBackground>
  );
}

const createStyles = (theme) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.primaryBg,
  },
  content: {
    padding: spacing.xl,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: theme.textPrimary,
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 16,
    color: theme.textSecondary,
    marginBottom: 30,
  },
  section: {
    marginBottom: 30,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.textPrimary,
    marginBottom: 15,
  },
  addFieldButton: {
    backgroundColor: theme.primaryAccent,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 10,
    ...createShadow(theme, 'small'),
  },
  addFieldButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  fieldCard: {
    backgroundColor: theme.cardBg,
    padding: 16,
    borderRadius: radius.lg,
    marginBottom: 12,
    ...createShadow(theme, 'small'),
  },
  fieldHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  toggleButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: theme.primaryBg,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  toggleButtonActive: {
    backgroundColor: theme.primaryAccent,
  },
  fieldLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.textPrimary,
    flex: 1,
  },
  fieldInput: {
    backgroundColor: theme.inputBg,
    padding: 12,
    borderRadius: 10,
    fontSize: 15,
    color: theme.textPrimary,
  },
  customBadge: {
    backgroundColor: theme.primaryAccent,
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: 'bold',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 8,
    marginRight: 12,
    overflow: 'hidden',
  },
  removeButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: theme.dangerButton,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addFieldCard: {
    backgroundColor: theme.cardBg,
    padding: 16,
    borderRadius: radius.lg,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: theme.primaryAccent,
    ...createShadow(theme, 'small'),
  },
  newFieldInput: {
    backgroundColor: theme.inputBg,
    padding: 14,
    borderRadius: 10,
    fontSize: 15,
    color: theme.textPrimary,
    marginBottom: 12,
  },
  addFieldButtons: {
    flexDirection: 'row',
    gap: 10,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: theme.primaryBg,
    padding: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: theme.textSecondary,
    fontSize: 15,
    fontWeight: 'bold',
  },
  confirmButton: {
    flex: 1,
    backgroundColor: theme.primaryAccent,
    padding: 12,
    borderRadius: 10,
    alignItems: 'center',
    ...createShadow(theme, 'small'),
  },
  confirmButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },
  emptyCustomFields: {
    backgroundColor: theme.cardBg,
    padding: 30,
    borderRadius: radius.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.border,
    borderStyle: 'dashed',
  },
  emptyText: {
    color: theme.textSecondary,
    fontSize: 15,
  },
  actionButtons: {
    gap: 12,
    marginTop: 10,
  },
  resetButton: {
    backgroundColor: theme.cardBg,
    padding: 16,
    borderRadius: radius.md,
    alignItems: 'center',
  },
  resetButtonText: {
    color: theme.textSecondary,
    fontSize: 16,
    fontWeight: 'bold',
  },
  saveButton: {
    backgroundColor: theme.successButton,
    padding: 18,
    borderRadius: radius.md,
    alignItems: 'center',
    ...createShadow(theme, 'medium'),
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  spacer: {
    height: 30,
  },
});