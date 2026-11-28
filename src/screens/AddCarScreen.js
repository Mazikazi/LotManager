import React, { useState, useEffect } from 'react';
import { View, TextInput, Text, TouchableOpacity, StyleSheet, ScrollView, Alert, Image, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { db, saveCustomFieldValue } from '../db/database';
import { useTheme } from '../utils/ThemeContext';
import { useCustomFields } from '../utils/useCustomFields';
import { createShadow, spacing, radius } from '../utils/spacing';
import { sanitizeString, validateYear, validatePrice, validateCarInput } from '../utils/validation';
import GradientBackground from '../components/GradientBackground';
import { useToast } from '../components/Toast';

export default function AddCarScreen({ navigation }) {
  const { theme } = useTheme();
  const toast = useToast();
  const styles = createStyles(theme);

  const [plateNumber, setPlateNumber] = useState('');
  const [modelName, setModelName] = useState('');
  const [year, setYear] = useState('');
  const [ownership, setOwnership] = useState('');
  const [loan, setLoan] = useState('');
  const [purchasePrice, setPurchasePrice] = useState('');
  const [imageUri, setImageUri] = useState(null);
  const [customFieldValues, setCustomFieldValues] = useState({});
  const [errors, setErrors] = useState({});

  const { getAllFields, loading } = useCustomFields();
  const allFields = getAllFields();

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.5,
    });

    if (!result.canceled) {
      setImageUri(result.assets[0].uri);
    }
  };

  const takePhoto = async () => {
    const permissionResult = await ImagePicker.requestCameraPermissionsAsync();

    if (permissionResult.granted === false) {
      Alert.alert('Permission Required', 'Camera permission is required!');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.5,
    });

    if (!result.canceled) {
      setImageUri(result.assets[0].uri);
    }
  };

  const setCustomFieldValue = (fieldId, value) => {
    setCustomFieldValues({
      ...customFieldValues,
      [fieldId]: value
    });
  };

  const resetForm = () => {
    setPlateNumber('');
    setModelName('');
    setYear('');
    setOwnership('');
    setLoan('');
    setPurchasePrice('');
    setImageUri(null);
    setCustomFieldValues({});
    setErrors({});
  };

  // Clear one error as soon as the user starts fixing it
  const clearError = (key) => {
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  // Ask first when there is something typed, so one mis-tap does not wipe the form
  const confirmReset = () => {
    const hasData =
      plateNumber || modelName || year || ownership || loan || purchasePrice || imageUri ||
      Object.values(customFieldValues).some(Boolean);
    if (!hasData) {
      resetForm();
      return;
    }
    Alert.alert('Clear the form?', 'Everything you typed will be removed.', [
      { text: 'Keep editing', style: 'cancel' },
      { text: 'Clear', style: 'destructive', onPress: resetForm },
    ]);
  };

  const saveCar = () => {
    const has = (id) => allFields.some((f) => f.id === id);
    const found = validateCarInput({
      plate: plateNumber,
      model: modelName,
      year,
      price: purchasePrice,
      enabled: { plate: has('plate_number'), model: has('model_name'), year: has('year'), price: has('purchase_price') },
    });
    if (Object.keys(found).length > 0) {
      setErrors(found);
      return;
    }
    setErrors({});

    try {
      // Sanitise all inputs before DB write (OWASP M4)
      const cleanPlate = sanitizeString(plateNumber);
      const cleanModel = sanitizeString(modelName);
      const cleanYear = validateYear(year);
      const cleanOwnership = sanitizeString(ownership);
      const cleanLoan = sanitizeString(loan);
      const cleanPrice = validatePrice(purchasePrice);

      const result = db.runSync(
        `INSERT INTO cars (plate_number, model_name, year, ownership, loan, purchase_price, image_uri) 
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          cleanPlate,
          cleanModel,
          cleanYear,
          cleanOwnership,
          cleanLoan,
          cleanPrice,
          imageUri || null
        ]
      );

      const carId = result.lastInsertRowId;

      // Save custom field values
      const customFields = allFields.filter(f => f.custom);
      customFields.forEach(field => {
        const value = sanitizeString(customFieldValues[field.id]);
        if (value) {
          saveCustomFieldValue(carId, field.id, value);
        }
      });

      // Clear the form so a second tap on Save cannot add the same car twice,
      // then show the stock list where the new car is at the top.
      resetForm();
      toast.show({
        message: `${cleanPlate || cleanModel || 'Car'} added to stock`,
        duration: 4000,
      });
      navigation.navigate('CarsTab');
    } catch (error) {
      Alert.alert('Error', 'Failed to add car. Please try again.');
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.primaryBg }} edges={['top']}>
      <GradientBackground>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
        <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
          <View style={styles.content}>
            <Text style={styles.title}>Add New Car</Text>
            <Text style={styles.subtitle}>Fill in the vehicle details</Text>

            {/* Image Preview */}
            {imageUri ? (
              <View style={styles.imageContainer}>
                <Image source={{ uri: imageUri }} style={styles.imagePreview} />
                <TouchableOpacity
                  style={styles.removeImageButton}
                  onPress={() => setImageUri(null)}
                  accessibilityRole="button"
                  accessibilityLabel="Remove photo"
                >
                  <Text style={styles.removeImageText}>✕</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.noImageContainer}>
                <MaterialCommunityIcons name="camera" size={50} color={theme.textSecondary} />
                <Text style={styles.noImageText}>No photo added</Text>
              </View>
            )}

            {/* Photo Buttons */}
            <View style={styles.photoButtons}>
              <TouchableOpacity style={styles.photoButton} onPress={takePhoto} accessibilityRole="button" accessibilityLabel="Take a photo with the camera">
                <MaterialCommunityIcons name="camera" size={20} color={theme.onAccent} />
                <Text style={styles.photoButtonText}>Take Photo</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.photoButton} onPress={pickImage} accessibilityRole="button" accessibilityLabel="Choose a photo from the gallery">
                <MaterialCommunityIcons name="image-multiple" size={20} color={theme.onAccent} />
                <Text style={styles.photoButtonText}>Choose Photo</Text>
              </TouchableOpacity>
            </View>

            {/* Dynamic Input Fields */}
            <View style={styles.formSection}>
              <Text style={styles.sectionTitle}>Vehicle Information</Text>

              {allFields.map((field) => {
                // Render default fields with their specific UI
                if (field.id === 'plate_number') {
                  return (
                    <View key={field.id} style={styles.inputGroup}>
                      <Text style={styles.inputLabel}>{field.label}</Text>
                      <TextInput
                        style={[styles.input, errors.vehicle && styles.inputError]}
                        placeholder={`e.g., MH-01-AB-1234`}
                        placeholderTextColor={theme.inputPlaceholder}
                        value={plateNumber}
                        onChangeText={(v) => { setPlateNumber(v); clearError('vehicle'); }}
                        autoCapitalize="characters"
                        autoCorrect={false}
                      />
                      {errors.vehicle && <Text style={styles.errorText}>{errors.vehicle}</Text>}
                    </View>
                  );
                }

                if (field.id === 'model_name') {
                  return (
                    <View key={field.id} style={styles.inputGroup}>
                      <Text style={styles.inputLabel}>{field.label}</Text>
                      <TextInput
                        style={[styles.input, errors.vehicle && styles.inputError]}
                        placeholder={`e.g., Honda City`}
                        placeholderTextColor={theme.inputPlaceholder}
                        value={modelName}
                        onChangeText={(v) => { setModelName(v); clearError('vehicle'); }}
                      />
                      {errors.vehicle && <Text style={styles.errorText}>{errors.vehicle}</Text>}
                    </View>
                  );
                }

                if (field.id === 'year') {
                  return (
                    <View key={field.id} style={styles.inputGroup}>
                      <Text style={styles.inputLabel}>{field.label}</Text>
                      <TextInput
                        style={[styles.input, errors.year && styles.inputError]}
                        placeholder={`e.g., 2020`}
                        placeholderTextColor={theme.inputPlaceholder}
                        value={year}
                        onChangeText={(v) => { setYear(v); clearError('year'); }}
                        keyboardType="numeric"
                        maxLength={4}
                      />
                      {errors.year && <Text style={styles.errorText}>{errors.year}</Text>}
                    </View>
                  );
                }

                if (field.id === 'ownership') {
                  return (
                    <View key={field.id} style={styles.inputGroup}>
                      <Text style={styles.inputLabel}>{field.label}</Text>
                      <View style={styles.buttonGroup}>
                        {['1st', '2nd', '3rd', '4+'].map((option) => (
                          <TouchableOpacity
                            key={option}
                            accessibilityRole="button"
                            accessibilityState={{ selected: ownership === option }}
                            accessibilityLabel={`Owner: ${option}`}
                            style={[
                              styles.optionButton,
                              ownership === option && styles.optionButtonActive
                            ]}
                            onPress={() => setOwnership(ownership === option ? '' : option)}
                          >
                            <Text style={[
                              styles.optionButtonText,
                              ownership === option && styles.optionButtonTextActive
                            ]}>
                              {option}
                            </Text>
                          </TouchableOpacity>
                        ))}
                      </View>
                    </View>
                  );
                }

                if (field.id === 'loan') {
                  return (
                    <View key={field.id} style={styles.inputGroup}>
                      <Text style={styles.inputLabel}>{field.label}</Text>
                      <View style={styles.buttonGroup}>
                        {['Yes', 'No'].map((option) => (
                          <TouchableOpacity
                            key={option}
                            accessibilityRole="button"
                            accessibilityState={{ selected: loan === option }}
                            accessibilityLabel={`Loan: ${option}`}
                            style={[
                              styles.optionButton,
                              loan === option && styles.optionButtonActive
                            ]}
                            onPress={() => setLoan(loan === option ? '' : option)}
                          >
                            <Text style={[
                              styles.optionButtonText,
                              loan === option && styles.optionButtonTextActive
                            ]}>
                              {option}
                            </Text>
                          </TouchableOpacity>
                        ))}
                      </View>
                    </View>
                  );
                }

                if (field.id === 'purchase_price') {
                  return (
                    <View key={field.id} style={styles.inputGroup}>
                      <Text style={styles.inputLabel}>{field.label} (₹)</Text>
                      <TextInput
                        style={[styles.input, errors.price && styles.inputError]}
                        placeholder={`e.g., 500000`}
                        placeholderTextColor={theme.inputPlaceholder}
                        value={purchasePrice}
                        onChangeText={(v) => { setPurchasePrice(v); clearError('price'); }}
                        keyboardType="numeric"
                      />
                      {errors.price && <Text style={styles.errorText}>{errors.price}</Text>}
                    </View>
                  );
                }

                // Render custom fields
                if (field.custom) {
                  return (
                    <View key={field.id} style={styles.inputGroup}>
                      <View style={styles.customFieldHeader}>
                        <Text style={styles.inputLabel}>{field.label}</Text>
                        <View style={styles.customBadge}>
                          <Text style={styles.customBadgeText}>Custom</Text>
                        </View>
                      </View>
                      <TextInput
                        style={styles.input}
                        placeholder={`Enter ${field.label.toLowerCase()}`}
                        placeholderTextColor={theme.inputPlaceholder}
                        value={customFieldValues[field.id] || ''}
                        onChangeText={(value) => setCustomFieldValue(field.id, value)}
                      />
                    </View>
                  );
                }

                return null;
              })}
            </View>

            {/* Buttons */}
            <View style={styles.buttonRow}>
              <TouchableOpacity style={styles.resetButton} onPress={confirmReset}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                  <MaterialCommunityIcons name="refresh" size={18} color={theme.textSecondary} />
                  <Text style={styles.resetButtonText}>Reset</Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity style={styles.saveButton} onPress={saveCar}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                  <MaterialCommunityIcons name="content-save" size={18} color="#FFFFFF" />
                  <Text style={styles.saveButtonText}>Save Car</Text>
                </View>
              </TouchableOpacity>
            </View>

            <View style={styles.spacer} />
          </View>
        </ScrollView>
        </KeyboardAvoidingView>
      </GradientBackground>
    </SafeAreaView>
  );
}

const createStyles = (theme) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.primaryBg,
    },
    content: {
      padding: spacing.xl,
    },
    loadingContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: theme.primaryBg,
    },
    loadingText: {
      color: theme.textPrimary,
      fontSize: 16,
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
      marginBottom: 25,
    },
    imageContainer: {
      position: 'relative',
      marginBottom: 20,
    },
    imagePreview: {
      width: '100%',
      height: 220,
      borderRadius: radius.xl,
      backgroundColor: theme.cardBg,
    },
    removeImageButton: {
      position: 'absolute',
      top: 10,
      right: 10,
      width: 44,
      height: 44,
      borderRadius: 22,
      backgroundColor: theme.dangerButton,
      justifyContent: 'center',
      alignItems: 'center',
    },
    removeImageText: {
      color: '#FFFFFF',
      fontSize: 18,
      fontWeight: 'bold',
    },
    noImageContainer: {
      height: 220,
      backgroundColor: theme.cardBg,
      borderRadius: radius.xl,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 20,
      borderWidth: 2,
      borderColor: theme.border,
      borderStyle: 'dashed',
    },
    noImageText: {
      color: theme.textSecondary,
      fontSize: 16,
      marginTop: spacing.sm,
    },
    photoButtons: {
      flexDirection: 'row',
      gap: 12,
      marginBottom: 30,
    },
    photoButton: {
      flex: 1,
      backgroundColor: theme.primaryAccent,
      padding: 18,
      borderRadius: radius.lg,
      alignItems: 'center',
      flexDirection: 'row',
      justifyContent: 'center',
      gap: 8,
      ...createShadow(theme, 'small'),
    },
    photoButtonText: {
      color: theme.onAccent,
      fontSize: 16,
      fontWeight: '600',
    },
    formSection: {
      marginBottom: 25,
    },
    sectionTitle: {
      fontSize: 20,
      fontWeight: 'bold',
      color: theme.textPrimary,
      marginBottom: 20,
    },
    inputGroup: {
      marginBottom: 20,
    },
    customFieldHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 8,
    },
    inputLabel: {
      fontSize: 14,
      fontWeight: '600',
      color: theme.textSecondary,
      flex: 1,
    },
    customBadge: {
      backgroundColor: theme.primaryAccent,
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 6,
    },
    customBadgeText: {
      color: theme.onAccent,
      fontSize: 12,
      fontWeight: 'bold',
    },
    input: {
      backgroundColor: theme.inputBg,
      padding: spacing.lg,
      borderRadius: radius.md,
      fontSize: 16,
      color: theme.textPrimary,
    },
    inputError: {
      borderWidth: 1.5,
      borderColor: theme.dangerButton,
    },
    errorText: {
      color: theme.loss,
      fontSize: 13,
      marginTop: 6,
    },
    buttonGroup: {
      flexDirection: 'row',
      gap: 10,
    },
    optionButton: {
      flex: 1,
      backgroundColor: theme.cardBg,
      padding: spacing.lg,
      borderRadius: radius.md,
      alignItems: 'center',
      ...createShadow(theme, 'small'),
    },
    optionButtonActive: {
      backgroundColor: theme.primaryAccent,
    },
    optionButtonText: {
      color: theme.textSecondary,
      fontSize: 16,
      fontWeight: '600',
    },
    optionButtonTextActive: {
      color: theme.onAccent,
    },
    buttonRow: {
      flexDirection: 'row',
      gap: 12,
      marginTop: 10,
    },
    resetButton: {
      flex: 1,
      backgroundColor: theme.cardBg,
      padding: spacing.xl,
      borderRadius: radius.lg,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: theme.border,
    },
    resetButtonText: {
      color: theme.textSecondary,
      fontSize: 16,
      fontWeight: 'bold',
    },
    saveButton: {
      flex: 2,
      backgroundColor: theme.successButton,
      padding: spacing.xl,
      borderRadius: radius.lg,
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