import React, { useState, useEffect, useMemo } from 'react';
import { View, Text, FlatList, TouchableOpacity, Image, Modal, TextInput, Alert, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { db, formatDate, getDaysInStock, saveCustomFieldValue } from '../db/database';
import { useTheme } from '../utils/ThemeContext';
import { useCustomFields } from '../utils/useCustomFields';
import LayoutToggle, { useLayoutMode } from '../components/LayoutToggle';
import EmptyState from '../components/EmptyState';
import { createSharedStyles } from '../styles/sharedStyles';
import { createCarListStyles } from '../styles/carListStyles';
import { sanitizeString, validateYear, validatePrice } from '../utils/validation';
import logger from '../utils/logger';
import GradientBackground from '../components/GradientBackground';

export default function CarListScreen({ navigation }) {
  const { theme } = useTheme();
  const styles = useMemo(() => ({ ...createSharedStyles(theme), ...createCarListStyles(theme) }), [theme]);

  const [cars, setCars] = useState([]);
  const [totalValue, setTotalValue] = useState(0);
  const [selectedCar, setSelectedCar] = useState(null);
  const [soldPrice, setSoldPrice] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [exchangeModalVisible, setExchangeModalVisible] = useState(false);
  const [layoutMode, changeLayout] = useLayoutMode('car_list_layout');

  // Exchange car fields
  const [exchangePlateNumber, setExchangePlateNumber] = useState('');
  const [exchangeModelName, setExchangeModelName] = useState('');
  const [exchangeYear, setExchangeYear] = useState('');
  const [exchangeOwnership, setExchangeOwnership] = useState('');
  const [exchangeLoan, setExchangeLoan] = useState('');
  const [exchangePrice, setExchangePrice] = useState('');
  const [exchangeImageUri, setExchangeImageUri] = useState(null);
  const [exchangeCustomFieldValues, setExchangeCustomFieldValues] = useState({});

  const { getAllFields, reload: reloadFields } = useCustomFields();
  const allFields = getAllFields();

  const loadCars = () => {
    try {
      const cars = db.getAllSync(
        `SELECT * FROM cars WHERE status = 'IN' ORDER BY created_at DESC`
      );
      setCars(cars);

      const totalResult = db.getFirstSync(
        `SELECT SUM(purchase_price) as total FROM cars WHERE status = 'IN'`
      );
      setTotalValue(totalResult?.total || 0);
    } catch (error) {
      logger.error('Error loading cars:', error);
    }
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadCars();
      reloadFields();
    });
    return unsubscribe;
  }, [navigation]);

  const openSellModal = (car) => {
    setSelectedCar(car);
    setSoldPrice('');
    setModalVisible(true);
  };

  const openExchangeModal = (car) => {
    setSelectedCar(car);
    setExchangePlateNumber('');
    setExchangeModelName('');
    setExchangeYear('');
    setExchangeOwnership('');
    setExchangeLoan('');
    setExchangePrice('');
    setExchangeImageUri(null);
    setExchangeCustomFieldValues({});
    setExchangeModalVisible(true);
  };

  const pickExchangeImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.5,
    });

    if (!result.canceled) {
      setExchangeImageUri(result.assets[0].uri);
    }
  };

  const takeExchangePhoto = async () => {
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
      setExchangeImageUri(result.assets[0].uri);
    }
  };

  const sellCar = () => {
    if (!soldPrice) {
      Alert.alert('Error', 'Please enter sold price');
      return;
    }

    const cleanPrice = validatePrice(soldPrice);
    if (cleanPrice == null) {
      Alert.alert('Error', 'Please enter a valid numeric price');
      return;
    }

    try {
      const currentDate = new Date().toISOString();
      db.runSync(
        `UPDATE cars SET status = 'SOLD', sold_price = ?, sold_at = ? WHERE id = ?`,
        [cleanPrice, currentDate, selectedCar.id]
      );

      Alert.alert('Success', 'Car sold successfully!');
      setModalVisible(false);
      loadCars();
    } catch (error) {
      logger.error('Failed to sell car:', error);
      Alert.alert('Error', 'Failed to sell car. Please try again.');
    }
  };

  const exchangeCar = () => {
    try {
      const currentDate = new Date().toISOString();

      // Sanitise all exchange inputs (OWASP M4)
      const cleanPrice = validatePrice(exchangePrice);
      const cleanPlate = sanitizeString(exchangePlateNumber);
      const cleanModel = sanitizeString(exchangeModelName);
      const cleanYear = validateYear(exchangeYear);
      const cleanOwnership = sanitizeString(exchangeOwnership);
      const cleanLoan = sanitizeString(exchangeLoan);

      db.runSync(
        `UPDATE cars SET status = 'EXCHANGED', sold_price = ?, sold_at = ? WHERE id = ?`,
        [cleanPrice, currentDate, selectedCar.id]
      );

      db.runSync(
        `INSERT INTO cars (plate_number, model_name, year, ownership, loan, purchase_price, image_uri) 
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          cleanPlate,
          cleanModel,
          cleanYear,
          cleanOwnership,
          cleanLoan,
          cleanPrice,
          exchangeImageUri || null
        ]
      );

      const newCarId = db.getFirstSync('SELECT last_insert_rowid() as id')?.id;

      // Save custom field values for the new car
      if (newCarId) {
        const customFields = allFields.filter(f => f.custom);
        customFields.forEach(field => {
          const value = sanitizeString(exchangeCustomFieldValues[field.id]);
          if (value) {
            saveCustomFieldValue(newCarId, field.id, value);
          }
        });
      }

      Alert.alert('Success', 'Car exchanged successfully!');
      setExchangeModalVisible(false);
      loadCars();
    } catch (error) {
      logger.error('Failed to exchange car:', error);
      Alert.alert('Error', 'Failed to exchange car. Please try again.');
    }
  };

  const openCarDetail = (car) => {
    navigation.navigate('CarDetail', { car, onRefresh: loadCars });
  };

  // ── Full Card Layout ──────────────────────────────────────────────────
  const renderFullCard = ({ item }) => {
    return (
      <TouchableOpacity
        style={styles.carCardFull}
        onPress={() => openCarDetail(item)}
        activeOpacity={0.7}
      >
        <View style={styles.imageContainer}>
          {item.image_uri ? (
            <Image source={{ uri: item.image_uri }} style={styles.carImageFull} />
          ) : (
            <View style={styles.noImageFull}>
              <MaterialCommunityIcons name="camera" size={48} color={theme.textSecondary} />
            </View>
          )}
        </View>

        <View style={styles.carDetails}>
          <Text style={styles.carTitle} numberOfLines={1}>
            {item.plate_number || item.model_name || 'Unknown Car'}
          </Text>
          {item.model_name && item.plate_number && (
            <Text style={styles.carSubtitle} numberOfLines={1}>{item.model_name}</Text>
          )}

          <View style={styles.carMetaRow}>
            {item.year && (
              <View style={styles.metaBadge}>
                <MaterialCommunityIcons name="calendar" size={13} color={theme.textSecondary} />
                <Text style={styles.metaBadgeText}>{item.year}</Text>
              </View>
            )}
            {item.ownership && (
              <View style={styles.metaBadge}>
                <MaterialCommunityIcons name="account" size={13} color={theme.textSecondary} />
                <Text style={styles.metaBadgeText}>{item.ownership}</Text>
              </View>
            )}
            {item.created_at && (
              <View style={[styles.metaBadge, { backgroundColor: theme.primaryAccent }]}>
                <MaterialCommunityIcons name="clock-outline" size={13} color={theme.textPrimary} />
                <Text style={[styles.metaBadgeText, { color: theme.textPrimary }]}>
                  {getDaysInStock(item.created_at, null)} days in stock
                </Text>
              </View>
            )}
          </View>

          <Text style={styles.carPrice}>
            ₹{item.purchase_price ? item.purchase_price.toLocaleString() : '0'}
          </Text>

          <View style={styles.actionButtons}>
            <TouchableOpacity
              style={styles.exchangeButton}
              onPress={(e) => {
                e.stopPropagation();
                openExchangeModal(item);
              }}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <MaterialCommunityIcons name="swap-horizontal" size={16} color={theme.textPrimary} />
                <Text style={styles.exchangeButtonText}>Exchange</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.sellButton}
              onPress={(e) => {
                e.stopPropagation();
                openSellModal(item);
              }}
            >
              <Text style={styles.sellButtonText}>SELL</Text>
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  // ── Compact Card Layout ───────────────────────────────────────────────
  const renderCompactCard = ({ item }) => {
    return (
      <TouchableOpacity
        style={styles.carCardCompact}
        onPress={() => openCarDetail(item)}
        activeOpacity={0.7}
      >
        {item.image_uri ? (
          <Image source={{ uri: item.image_uri }} style={styles.carImageCompact} />
        ) : (
          <View style={styles.noImageCompact}>
            <MaterialCommunityIcons name="camera" size={32} color={theme.textSecondary} />
          </View>
        )}

        <View style={styles.carDetailsCompact}>
          <Text style={styles.carTitleCompact} numberOfLines={1}>
            {item.plate_number || item.model_name || 'Unknown Car'}
          </Text>
          {item.model_name && item.plate_number && (
            <Text style={styles.carSubtitleCompact} numberOfLines={1}>{item.model_name}</Text>
          )}

          {item.year && (
            <Text style={styles.carInfoCompact}>Year: {item.year}</Text>
          )}

          <Text style={styles.carPriceCompact}>
            ₹{item.purchase_price ? item.purchase_price.toLocaleString() : '0'}
          </Text>

          <View style={styles.actionButtonsCompact}>
            <TouchableOpacity
              style={styles.exchangeButtonCompact}
              onPress={(e) => {
                e.stopPropagation();
                openExchangeModal(item);
              }}
            >
              <MaterialCommunityIcons name="swap-horizontal" size={16} color={theme.textPrimary} />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.sellButtonCompact}
              onPress={(e) => {
                e.stopPropagation();
                openSellModal(item);
              }}
            >
              <Text style={styles.sellButtonTextCompact}>SELL</Text>
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  // ── Grid Card Layout ──────────────────────────────────────────────────
  const renderGridCard = ({ item }) => {
    return (
      <TouchableOpacity
        style={styles.carCardGrid}
        onPress={() => openCarDetail(item)}
        activeOpacity={0.7}
      >
        {item.image_uri ? (
          <Image source={{ uri: item.image_uri }} style={styles.carImageGrid} />
        ) : (
          <View style={styles.noImageGrid}>
            <MaterialCommunityIcons name="camera" size={40} color={theme.textSecondary} />
          </View>
        )}

        <View style={styles.carDetailsGrid}>
          <Text style={styles.carTitleGrid} numberOfLines={2}>
            {item.plate_number || item.model_name || 'Unknown Car'}
          </Text>

          <Text style={styles.carPriceGrid}>
            ₹{item.purchase_price ? item.purchase_price.toLocaleString() : '0'}
          </Text>

          <View style={styles.actionButtonsGrid}>
            <TouchableOpacity
              style={styles.exchangeButtonGrid}
              onPress={(e) => {
                e.stopPropagation();
                openExchangeModal(item);
              }}
            >
              <MaterialCommunityIcons name="swap-horizontal" size={14} color={theme.textPrimary} />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.sellButtonGrid}
              onPress={(e) => {
                e.stopPropagation();
                openSellModal(item);
              }}
            >
              <Text style={styles.sellButtonTextGrid}>SELL</Text>
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.primaryBg }} edges={['top']}>
      <GradientBackground>
        <View style={styles.container}>
          {/* Total Value Card */}
          <View style={styles.totalCard}>
            <View style={styles.totalCardIcon}>
              <MaterialCommunityIcons name="car" size={30} color={theme.textPrimary} />
            </View>
            <View style={styles.totalCardContent}>
              <Text style={styles.totalLabel}>Total In-Stock Value</Text>
              <Text style={styles.totalValue}>₹{totalValue.toLocaleString()}</Text>
              <Text style={styles.totalCount}>{cars.length} Cars Available</Text>
            </View>
          </View>

          {/* Layout Toggle */}
          <LayoutToggle layoutMode={layoutMode} onChangeLayout={changeLayout} />

          {/* Car List */}
          {cars.length === 0 ? (
            <EmptyState
              icon="car"
              title="No cars in stock"
              subtitle="Add your first vehicle to get started"
              buttonText="Add First Car"
              onButtonPress={() => navigation.navigate('AddTab')}
            />
          ) : (
            <FlatList
              data={cars}
              renderItem={layoutMode === 'full' ? renderFullCard : layoutMode === 'compact' ? renderCompactCard : renderGridCard}
              keyExtractor={item => item.id.toString()}
              contentContainerStyle={styles.listContent}
              showsVerticalScrollIndicator={false}
              numColumns={layoutMode === 'grid' ? 2 : 1}
              key={layoutMode}
            />
          )}

          {/* Sell Modal */}
          <Modal
            visible={modalVisible}
            transparent={true}
            animationType="fade"
            onRequestClose={() => setModalVisible(false)}
          >
            <View style={styles.modalOverlay}>
              <View style={styles.modalContent}>
                <MaterialCommunityIcons name="cash" size={46} color={theme.primaryAccent} style={{ alignSelf: 'center', marginBottom: 16 }} />
                <Text style={styles.modalTitle}>Sell Car</Text>
                <Text style={styles.modalSubtitle}>
                  {selectedCar?.plate_number || selectedCar?.model_name}
                </Text>

                <View style={styles.modalInfoCard}>
                  <Text style={styles.modalInfoLabel}>Purchase Price</Text>
                  <Text style={styles.modalInfoValue}>
                    ₹{selectedCar?.purchase_price?.toLocaleString() || 0}
                  </Text>
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Sold Price (₹)</Text>
                  <TextInput
                    style={styles.modalInput}
                    placeholder="Enter selling price"
                    placeholderTextColor={theme.textSecondary}
                    value={soldPrice}
                    onChangeText={setSoldPrice}
                    keyboardType="numeric"
                  />
                </View>

                {soldPrice && (
                  <View style={[styles.profitPreview, {
                    backgroundColor: (parseInt(soldPrice) - (selectedCar?.purchase_price || 0)) >= 0
                      ? theme.successButton
                      : theme.dangerButton
                  }]}>
                    <Text style={styles.profitPreviewText}>
                      {(parseInt(soldPrice) - (selectedCar?.purchase_price || 0)) >= 0 ? 'Profit' : 'Loss'}:
                      {' '}₹{Math.abs(parseInt(soldPrice) - (selectedCar?.purchase_price || 0)).toLocaleString()}
                    </Text>
                  </View>
                )}

                <View style={styles.modalButtons}>
                  <TouchableOpacity
                    style={styles.cancelButton}
                    onPress={() => setModalVisible(false)}
                  >
                    <Text style={styles.cancelButtonText}>Cancel</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.confirmButton}
                    onPress={sellCar}
                  >
                    <Text style={styles.confirmButtonText}>Confirm Sale</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </Modal>

          {/* Exchange Modal */}
          <Modal
            visible={exchangeModalVisible}
            transparent={true}
            animationType="slide"
            onRequestClose={() => setExchangeModalVisible(false)}
          >
            <KeyboardAvoidingView
              behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
              style={{ flex: 1 }}
            >
              <View style={styles.modalOverlay}>
                <View style={[styles.modalContent, styles.exchangeModalContent]}>
                  <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
                    <View style={{ alignItems: 'center', marginBottom: 10 }}>
                      <MaterialCommunityIcons name="swap-horizontal" size={46} color={theme.primaryAccent} style={{ marginBottom: 16 }} />
                      <Text style={styles.modalTitle}>Exchange Car</Text>
                    </View>

                    {/* Old Car Info (read-only) */}
                    <View style={styles.oldCarCard}>
                      <Text style={styles.oldCarLabel}>Old Car (Leaving Stock)</Text>
                      <Text style={styles.oldCarName}>
                        {selectedCar?.plate_number || selectedCar?.model_name || 'Unknown'}
                        {selectedCar?.model_name && selectedCar?.plate_number ? ` — ${selectedCar.model_name}` : ''}
                      </Text>
                      <View style={styles.oldCarPriceRow}>
                        <MaterialCommunityIcons name="cash" size={16} color={theme.primaryAccent} />
                        <Text style={styles.oldCarPrice}>
                          Value: ₹{selectedCar?.purchase_price?.toLocaleString() || '0'}
                        </Text>
                      </View>
                    </View>

                    {/* New Car Details */}
                    <Text style={styles.newCarLabel}>New Car Details</Text>

                    {exchangeImageUri && (
                      <Image source={{ uri: exchangeImageUri }} style={styles.exchangeImage} />
                    )}

                    <View style={styles.photoButtonsSmall}>
                      <TouchableOpacity style={styles.photoButtonSmall} onPress={takeExchangePhoto}>
                        <MaterialCommunityIcons name="camera" size={24} color={theme.textPrimary} />
                      </TouchableOpacity>
                      <TouchableOpacity style={styles.photoButtonSmall} onPress={pickExchangeImage}>
                        <MaterialCommunityIcons name="image-multiple" size={24} color={theme.textPrimary} />
                      </TouchableOpacity>
                    </View>

                    <View style={styles.exchangeForm}>
                      {/* Render all fields EXCEPT purchase_price */}
                      {allFields.filter(f => f.id !== 'purchase_price').map((field) => {
                        if (field.id === 'plate_number') {
                          return (
                            <TextInput
                              key={field.id}
                              style={styles.exchangeInput}
                              placeholder={`New Car ${field.label}`}
                              placeholderTextColor={theme.textSecondary}
                              value={exchangePlateNumber}
                              onChangeText={setExchangePlateNumber}
                            />
                          );
                        }
                        if (field.id === 'model_name') {
                          return (
                            <TextInput
                              key={field.id}
                              style={styles.exchangeInput}
                              placeholder={`New Car ${field.label}`}
                              placeholderTextColor={theme.textSecondary}
                              value={exchangeModelName}
                              onChangeText={setExchangeModelName}
                            />
                          );
                        }
                        if (field.id === 'year') {
                          return (
                            <TextInput
                              key={field.id}
                              style={styles.exchangeInput}
                              placeholder={field.label}
                              placeholderTextColor={theme.textSecondary}
                              value={exchangeYear}
                              onChangeText={setExchangeYear}
                              keyboardType="numeric"
                            />
                          );
                        }
                        if (field.id === 'ownership') {
                          return (
                            <View key={field.id} style={{ marginBottom: 4 }}>
                              <Text style={styles.oldCarLabel}>{field.label}</Text>
                              <View style={{ flexDirection: 'row', gap: 8 }}>
                                {['1st', '2nd', '3rd', '4+'].map((option) => (
                                  <TouchableOpacity
                                    key={option}
                                    style={[{
                                      flex: 1,
                                      backgroundColor: exchangeOwnership === option ? theme.primaryAccent : theme.primaryBg,
                                      paddingVertical: 10,
                                      borderRadius: 10,
                                      alignItems: 'center',
                                      borderWidth: 1,
                                      borderColor: exchangeOwnership === option ? theme.primaryAccent : theme.border,
                                    }]}
                                    onPress={() => setExchangeOwnership(option)}
                                  >
                                    <Text style={{
                                      color: theme.textPrimary,
                                      fontWeight: exchangeOwnership === option ? 'bold' : 'normal',
                                      fontSize: 14,
                                    }}>{option}</Text>
                                  </TouchableOpacity>
                                ))}
                              </View>
                            </View>
                          );
                        }
                        if (field.id === 'loan') {
                          return (
                            <View key={field.id} style={{ marginBottom: 4 }}>
                              <Text style={styles.oldCarLabel}>{field.label}</Text>
                              <View style={{ flexDirection: 'row', gap: 8 }}>
                                {['Yes', 'No'].map((option) => (
                                  <TouchableOpacity
                                    key={option}
                                    style={[{
                                      flex: 1,
                                      backgroundColor: exchangeLoan === option ? theme.primaryAccent : theme.primaryBg,
                                      paddingVertical: 10,
                                      borderRadius: 10,
                                      alignItems: 'center',
                                      borderWidth: 1,
                                      borderColor: exchangeLoan === option ? theme.primaryAccent : theme.border,
                                    }]}
                                    onPress={() => setExchangeLoan(option)}
                                  >
                                    <Text style={{
                                      color: theme.textPrimary,
                                      fontWeight: exchangeLoan === option ? 'bold' : 'normal',
                                      fontSize: 14,
                                    }}>{option}</Text>
                                  </TouchableOpacity>
                                ))}
                              </View>
                            </View>
                          );
                        }
                        // Custom fields
                        if (field.custom) {
                          return (
                            <TextInput
                              key={field.id}
                              style={styles.exchangeInput}
                              placeholder={field.label}
                              placeholderTextColor={theme.textSecondary}
                              value={exchangeCustomFieldValues[field.id] || ''}
                              onChangeText={(value) => setExchangeCustomFieldValues(prev => ({ ...prev, [field.id]: value }))}
                            />
                          );
                        }
                        return null;
                      })}

                      {/* Purchase Price — always last, with highlighted border */}
                      {allFields.some(f => f.id === 'purchase_price') && (
                        <View>
                          <Text style={styles.exchangePriceLabel}>New Car Purchase Price (₹)</Text>
                          <TextInput
                            style={[styles.exchangeInput, styles.exchangePriceInput]}
                            placeholder="Enter purchase price"
                            placeholderTextColor={theme.textSecondary}
                            value={exchangePrice}
                            onChangeText={setExchangePrice}
                            keyboardType="numeric"
                          />
                        </View>
                      )}
                    </View>

                    <View style={styles.modalButtons}>
                      <TouchableOpacity
                        style={styles.cancelButton}
                        onPress={() => setExchangeModalVisible(false)}
                      >
                        <Text style={styles.cancelButtonText}>Cancel</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={styles.confirmButton}
                        onPress={exchangeCar}
                      >
                        <Text style={styles.confirmButtonText}>Confirm Exchange</Text>
                      </TouchableOpacity>
                    </View>
                  </ScrollView>
                </View>
              </View>
            </KeyboardAvoidingView>
          </Modal>
        </View>
      </GradientBackground>
    </SafeAreaView>
  );
}