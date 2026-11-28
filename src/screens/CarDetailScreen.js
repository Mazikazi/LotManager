import React, { useState, useEffect } from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet, ScrollView, Alert, TextInput } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { db, getCustomFieldValues, saveCustomFieldValue, deleteCustomFields, formatDate, getDaysInStock } from '../db/database';
import { useTheme } from '../utils/ThemeContext';
import { useCustomFields } from '../utils/useCustomFields';
import { createShadow, spacing, radius } from '../utils/spacing';
import { sanitizeString, validateYear, validatePrice, validateCarInput } from '../utils/validation';
import GradientBackground from '../components/GradientBackground';
import { useToast } from '../components/Toast';


export default function CarDetailScreen({ route, navigation }) {
  const { theme } = useTheme();
  const toast = useToast();
  const styles = createStyles(theme);

  const { car, onRefresh } = route.params;
  const [editMode, setEditMode] = useState(false);
  const [plateNumber, setPlateNumber] = useState(car.plate_number || '');
  const [modelName, setModelName] = useState(car.model_name || '');
  const [year, setYear] = useState(car.year ? car.year.toString() : '');
  const [ownership, setOwnership] = useState(car.ownership || '');
  const [loan, setLoan] = useState(car.loan || '');
  const [purchasePrice, setPurchasePrice] = useState(car.purchase_price ? car.purchase_price.toString() : '');
  const [imageUri, setImageUri] = useState(car.image_uri);
  const [customFieldValues, setCustomFieldValues] = useState({});

  const { getAllFields, loading } = useCustomFields();
  const allFields = getAllFields();

  useEffect(() => {
    // Load custom field values for this car
    const loadCustomFields = async () => {
      const values = getCustomFieldValues(car.id);
      setCustomFieldValues(values);
    };
    loadCustomFields();
  }, [car.id]);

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

  const saveChanges = () => {
    const has = (id) => allFields.some((f) => f.id === id);
    const found = validateCarInput({
      plate: plateNumber,
      model: modelName,
      year,
      price: purchasePrice,
      enabled: { plate: has('plate_number'), model: has('model_name'), year: has('year'), price: has('purchase_price') },
    });
    if (Object.keys(found).length > 0) {
      Alert.alert('Please check the form', Object.values(found).join('\n'));
      return;
    }

    try {
      // Sanitise all inputs before DB update (OWASP M4)
      const cleanPlate = sanitizeString(plateNumber);
      const cleanModel = sanitizeString(modelName);
      const cleanYear = validateYear(year);
      const cleanOwnership = sanitizeString(ownership);
      const cleanLoan = sanitizeString(loan);
      const cleanPrice = validatePrice(purchasePrice);

      db.runSync(
        `UPDATE cars SET plate_number = ?, model_name = ?, year = ?, ownership = ?, loan = ?, purchase_price = ?, image_uri = ? WHERE id = ?`,
        [
          cleanPlate,
          cleanModel,
          cleanYear,
          cleanOwnership,
          cleanLoan,
          cleanPrice,
          imageUri || null,
          car.id
        ]
      );

      // Save custom field values
      const customFields = allFields.filter(f => f.custom);
      customFields.forEach(field => {
        const value = sanitizeString(customFieldValues[field.id]);
        if (value) {
          saveCustomFieldValue(car.id, field.id, value);
        }
      });

      setEditMode(false);
      if (onRefresh) onRefresh();
      navigation.goBack();
      toast.show({ message: 'Changes saved', duration: 3500 });
    } catch (error) {
      Alert.alert('Error', 'Failed to update car. Please try again.');
    }
  };

  const deleteCar = () => {
    Alert.alert(
      'Delete Car',
      'Are you sure you want to delete this car? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            try {
              deleteCustomFields(car.id);
              db.runSync(`DELETE FROM cars WHERE id = ?`, [car.id]);
              if (onRefresh) onRefresh();
              navigation.goBack();
              toast.show({ message: 'Car deleted', duration: 3500 });
            } catch (error) {
              Alert.alert('Error', 'Failed to delete car. Please try again.');
            }
          }
        }
      ]
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  const customFields = allFields.filter(f => f.custom);

  return (
    <GradientBackground>
      <ScrollView style={styles.container}>
        <View style={styles.content}>
          {/* Car Image */}
          <View style={styles.imageContainer}>
            {imageUri ? (
              <Image source={{ uri: imageUri }} style={styles.carImage} />
            ) : (
              <View style={styles.noImage}>
                <MaterialCommunityIcons name="camera" size={60} color={theme.textSecondary} />
                <Text style={styles.noImageText}>No photo available</Text>
              </View>
            )}

            {editMode && (
              <View style={styles.photoEditButtons}>
                <TouchableOpacity style={styles.photoEditButton} onPress={takePhoto}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <MaterialCommunityIcons name="camera" size={18} color={theme.onAccent} />
                    <Text style={styles.photoEditButtonText}>Camera</Text>
                  </View>
                </TouchableOpacity>
                <TouchableOpacity style={styles.photoEditButton} onPress={pickImage}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <MaterialCommunityIcons name="image-multiple" size={18} color={theme.onAccent} />
                    <Text style={styles.photoEditButtonText}>Gallery</Text>
                  </View>
                </TouchableOpacity>
              </View>
            )}
          </View>

          {/* Car Details */}
          {editMode ? (
            // EDIT MODE
            <View style={styles.editSection}>
              <Text style={styles.sectionTitle}>Edit Vehicle Details</Text>

              {allFields.map((field) => {
                // Render default fields
                if (field.id === 'plate_number') {
                  return (
                    <View key={field.id} style={styles.inputGroup}>
                      <Text style={styles.inputLabel}>{field.label}</Text>
                      <TextInput
                        style={styles.input}
                        placeholder={field.label}
                        placeholderTextColor={theme.inputPlaceholder}
                        value={plateNumber}
                        onChangeText={setPlateNumber}
                      />
                    </View>
                  );
                }

                if (field.id === 'model_name') {
                  return (
                    <View key={field.id} style={styles.inputGroup}>
                      <Text style={styles.inputLabel}>{field.label}</Text>
                      <TextInput
                        style={styles.input}
                        placeholder={field.label}
                        placeholderTextColor={theme.inputPlaceholder}
                        value={modelName}
                        onChangeText={setModelName}
                      />
                    </View>
                  );
                }

                if (field.id === 'year') {
                  return (
                    <View key={field.id} style={styles.inputGroup}>
                      <Text style={styles.inputLabel}>{field.label}</Text>
                      <TextInput
                        style={styles.input}
                        placeholder={field.label}
                        placeholderTextColor={theme.inputPlaceholder}
                        value={year}
                        onChangeText={setYear}
                        keyboardType="numeric"
                      />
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
                        style={styles.input}
                        placeholder={field.label}
                        placeholderTextColor={theme.inputPlaceholder}
                        value={purchasePrice}
                        onChangeText={setPurchasePrice}
                        keyboardType="numeric"
                      />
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
                        placeholder={field.label}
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
          ) : (
            // VIEW MODE
            <View style={styles.detailSection}>
              <Text style={styles.carTitle}>
                {car.plate_number || car.model_name || 'Unknown Car'}
              </Text>
              {car.model_name && car.plate_number && (
                <Text style={styles.carSubtitle}>{car.model_name}</Text>
              )}

              <View style={[styles.statusBadge, car.status === 'EXCHANGED' && { backgroundColor: theme.sellButton }]}>
                <MaterialCommunityIcons
                  name={car.status === 'EXCHANGED' ? 'swap-horizontal' : 'map-marker'}
                  size={14}
                  color={theme.onAccent}
                />
                <Text style={styles.statusText}>
                  {car.status === 'IN' ? 'In Stock' : car.status === 'EXCHANGED' ? 'Exchanged' : 'Sold'}
                </Text>
              </View>

              <View style={styles.infoGrid}>
                {car.year && (
                  <View style={styles.infoCard}>
                    <Text style={styles.infoLabel}>Year</Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      <MaterialCommunityIcons name="calendar" size={18} color={theme.textPrimary} />
                      <Text style={styles.infoValue}>{car.year}</Text>
                    </View>
                  </View>
                )}

                {car.ownership && (
                  <View style={styles.infoCard}>
                    <Text style={styles.infoLabel}>Ownership</Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      <MaterialCommunityIcons name="account" size={18} color={theme.textPrimary} />
                      <Text style={styles.infoValue}>{car.ownership}</Text>
                    </View>
                  </View>
                )}

                {car.loan && (
                  <View style={styles.infoCard}>
                    <Text style={styles.infoLabel}>Loan</Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      <MaterialCommunityIcons name="credit-card" size={18} color={theme.textPrimary} />
                      <Text style={styles.infoValue}>{car.loan}</Text>
                    </View>
                  </View>
                )}

                <View style={styles.infoCard}>
                  <Text style={styles.infoLabel}>Purchase Price</Text>
                  <Text style={styles.infoPriceValue}>₹{car.purchase_price?.toLocaleString() || '0'}</Text>
                </View>

                {/* Custom Fields Display */}
                {customFields.map((field) => {
                  const value = customFieldValues[field.id];
                  if (!value) return null;

                  return (
                    <View key={field.id} style={styles.infoCard}>
                      <View style={styles.customFieldHeader}>
                        <Text style={styles.infoLabel}>{field.label}</Text>
                        <View style={styles.customBadgeSmall}>
                          <Text style={styles.customBadgeTextSmall}>Custom</Text>
                        </View>
                      </View>
                      <Text style={styles.infoValue}>{value}</Text>
                    </View>
                  );
                })}
              </View>
            </View>
          )}

          {/* Date Information Cards */}
          <View style={styles.dateSection}>
            {car.created_at && (
              <View style={styles.timestampCard}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                  <MaterialCommunityIcons name="inbox-arrow-down" size={12} color={theme.textSecondary} />
                  <Text style={styles.timestampLabel}>Added to Stock</Text>
                </View>
                <Text style={styles.timestampValue}>{formatDate(car.created_at)}</Text>
                <Text style={styles.timestampDate}>
                  {new Date(car.created_at).toLocaleDateString('en-IN', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </Text>
              </View>
            )}

            {car.sold_at && (
              <View style={styles.timestampCard}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                  <MaterialCommunityIcons name="cash" size={12} color={theme.textSecondary} />
                  <Text style={styles.timestampLabel}>Sold On</Text>
                </View>
                <Text style={styles.timestampValue}>{formatDate(car.sold_at)}</Text>
                <Text style={styles.timestampDate}>
                  {new Date(car.sold_at).toLocaleDateString('en-IN', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </Text>
              </View>
            )}

            {car.created_at && (
              <View style={[styles.timestampCard, { backgroundColor: car.status === 'SOLD' ? theme.successButton : theme.primaryAccent }]}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                  <MaterialCommunityIcons
                    name={car.status === 'SOLD' ? 'timer-outline' : 'clock-outline'}
                    size={12}
                    color={car.status === 'SOLD' ? '#FFFFFF' : theme.onAccent}
                  />
                  <Text style={[styles.timestampLabel, { color: car.status === 'SOLD' ? '#FFFFFF' : theme.onAccent }]}>
                    {car.status === 'SOLD' ? 'Time to Sell' : 'Days in Stock'}
                  </Text>
                </View>
                <Text style={[styles.timestampValue, { color: car.status === 'SOLD' ? '#FFFFFF' : theme.onAccent }]}>
                  {getDaysInStock(car.created_at, car.sold_at)} days
                </Text>
              </View>
            )}
          </View>

          {/* Sell: the main action for a car in stock. It opens the sell window on the Cars tab. */}
          {!editMode && car.status === 'IN' && (
            <TouchableOpacity
              style={styles.sellButton}
              onPress={() => navigation.navigate('MainTabs', { screen: 'CarsTab', params: { sellCarId: car.id } })}
              accessibilityRole="button"
              accessibilityLabel="Sell this car"
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                <MaterialCommunityIcons name="cash" size={20} color={theme.onAccent} />
                <Text style={styles.sellButtonText}>Sell this car</Text>
              </View>
            </TouchableOpacity>
          )}

          {/* Action Buttons */}
          <View style={styles.actionButtons}>
            {editMode ? (
              <>
                <TouchableOpacity
                  style={styles.cancelButton}
                  onPress={() => setEditMode(false)}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.saveButton}
                  onPress={saveChanges}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                    <MaterialCommunityIcons name="content-save" size={18} color="#FFFFFF" />
                    <Text style={styles.saveButtonText}>Save Changes</Text>
                  </View>
                </TouchableOpacity>
              </>
            ) : (
              <>
                <TouchableOpacity
                  style={styles.editButton}
                  onPress={() => setEditMode(true)}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                    <MaterialCommunityIcons name="pencil" size={18} color={theme.textPrimary} />
                    <Text style={styles.editButtonText}>Edit</Text>
                  </View>
                </TouchableOpacity>

              </>
            )}
          </View>

          {/* Delete is rare and cannot be undone, so it is a quiet link under the main buttons */}
          {!editMode && (
            <TouchableOpacity
              style={styles.deleteLink}
              onPress={deleteCar}
              accessibilityRole="button"
              accessibilityLabel="Delete this car"
            >
              <MaterialCommunityIcons name="delete-outline" size={20} color={theme.loss} />
              <Text style={styles.deleteLinkText}>Delete this car</Text>
            </TouchableOpacity>
          )}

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
    padding: 20,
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
  imageContainer: {
    marginBottom: 25,
  },
  carImage: {
    width: '100%',
    height: 280,
    borderRadius: radius.xl,
    backgroundColor: theme.cardBg,
  },
  noImage: {
    width: '100%',
    height: 280,
    borderRadius: radius.xl,
    backgroundColor: theme.cardBg,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: theme.border,
    borderStyle: 'dashed',
  },
  noImageText: {
    color: theme.textSecondary,
    fontSize: 16,
    marginTop: 10,
  },
  photoEditButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 15,
  },
  photoEditButton: {
    flex: 1,
    backgroundColor: theme.primaryAccent,
    padding: 14,
    borderRadius: radius.md,
    alignItems: 'center',
    ...createShadow(theme, 'small'),
  },
  photoEditButtonText: {
    color: theme.onAccent,
    fontSize: 15,
    fontWeight: '600',
  },
  detailSection: {
    marginBottom: 25,
  },
  carTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: theme.textPrimary,
    marginBottom: 8,
  },
  carSubtitle: {
    fontSize: 18,
    color: theme.textSecondary,
    marginBottom: 15,
  },
  statusBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: theme.primaryAccent,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    marginBottom: 25,
  },
  statusText: {
    color: theme.onAccent,
    fontSize: 14,
    fontWeight: '600',
  },
  infoGrid: {
    gap: 12,
  },
  infoCard: {
    backgroundColor: theme.cardBg,
    padding: 18,
    borderRadius: radius.lg,
    ...createShadow(theme, 'small'),
  },
  infoLabel: {
    fontSize: 13,
    color: theme.textSecondary,
    marginBottom: 6,
  },
  infoValue: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.textPrimary,
  },
  infoPriceValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: theme.accentText,
  },
  dateSection: {
    gap: 12,
    marginTop: 12,
  },
  timestampCard: {
    backgroundColor: theme.cardBg,
    padding: 15,
    borderRadius: radius.lg,
    ...createShadow(theme, 'small'),
  },
  timestampLabel: {
    fontSize: 12,
    color: theme.textSecondary,
    marginBottom: 6,
  },
  timestampValue: {
    fontSize: 18,
    color: theme.textPrimary,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  timestampDate: {
    fontSize: 13,
    color: theme.textSecondary,
  },
  editSection: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.textPrimary,
    marginBottom: 20,
  },
  inputGroup: {
    marginBottom: 18,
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
  customBadgeSmall: {
    backgroundColor: theme.primaryAccent,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 5,
  },
  customBadgeTextSmall: {
    color: theme.onAccent,
    fontSize: 9,
    fontWeight: 'bold',
  },
  input: {
    backgroundColor: theme.inputBg,
    padding: spacing.lg,
    borderRadius: radius.md,
    fontSize: 16,
    color: theme.textPrimary,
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
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 10,
  },
  sellButton: {
    backgroundColor: theme.primaryAccent,
    padding: 18,
    borderRadius: radius.lg,
    alignItems: 'center',
    marginTop: 10,
    ...createShadow(theme, 'medium'),
  },
  sellButtonText: {
    color: theme.onAccent,
    fontSize: 17,
    fontWeight: 'bold',
  },
  editButton: {
    flex: 1,
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: theme.primaryAccent,
    padding: 16,
    borderRadius: radius.lg,
    alignItems: 'center',
  },
  editButtonText: {
    color: theme.textPrimary,
    fontSize: 17,
    fontWeight: 'bold',
  },
  deleteLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    minHeight: 48,
    marginTop: 16,
  },
  deleteLinkText: {
    color: theme.loss,
    fontSize: 16,
    fontWeight: '600',
  },
  deleteButton: {
    flex: 1,
    backgroundColor: theme.dangerButton,
    padding: 18,
    borderRadius: radius.lg,
    alignItems: 'center',
    ...createShadow(theme, 'medium'),
  },
  deleteButtonText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: 'bold',
  },
  cancelButton: {
    flex: 1,
    backgroundColor: theme.cardBg,
    padding: 18,
    borderRadius: radius.lg,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: theme.textSecondary,
    fontSize: 17,
    fontWeight: 'bold',
  },
  saveButton: {
    flex: 1,
    backgroundColor: theme.successButton,
    padding: 18,
    borderRadius: radius.lg,
    alignItems: 'center',
    ...createShadow(theme, 'medium'),
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: 'bold',
  },
  spacer: {
    height: 30,
  },
});