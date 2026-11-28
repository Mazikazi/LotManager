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
import { getStockAge, matchesQuery } from '../utils/helpers';
import SearchSortBar from '../components/SearchSortBar';
import { createCarListStyles } from '../styles/carListStyles';
import { sanitizeString, validateYear, validatePrice, validateCarInput } from '../utils/validation';
import GradientBackground from '../components/GradientBackground';
import { useToast } from '../components/Toast';

export default function CarListScreen({ navigation, route }) {
  const { theme } = useTheme();
  const toast = useToast();
  const styles = useMemo(() => ({ ...createSharedStyles(theme), ...createCarListStyles(theme) }), [theme]);

  const [cars, setCars] = useState([]);
  const [totalValue, setTotalValue] = useState(0);
  const [selectedCar, setSelectedCar] = useState(null);
  const [soldPrice, setSoldPrice] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [exchangeModalVisible, setExchangeModalVisible] = useState(false);
  const [layoutMode, changeLayout] = useLayoutMode('car_list_layout');
  const [loadError, setLoadError] = useState(false);
  const [query, setQuery] = useState('');
  const [sortIndex, setSortIndex] = useState(0);
  const [sellError, setSellError] = useState('');
  const [exchangeErrors, setExchangeErrors] = useState({});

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
      setLoadError(false);
    } catch (error) {
      setLoadError(true);
    }
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadCars();
      reloadFields();

    });
    return unsubscribe;
  }, [navigation]);

  // Opened from the Home "slow stock" card, or from "Sell this car" on the details screen
  useEffect(() => {
    if (route?.params?.sort === 'longest') {
      setSortIndex(1);
      setQuery('');
      navigation.setParams({ sort: undefined });
    }

    const sellCarId = route?.params?.sellCarId;
    if (sellCarId) {
      navigation.setParams({ sellCarId: undefined });
      try {
        const car = db.getFirstSync(`SELECT * FROM cars WHERE id = ? AND status = 'IN'`, [sellCarId]);
        if (car) openSellModal(car);
      } catch (error) {
        // The car list itself shows an error if the database cannot be read
      }
    }
  }, [route?.params?.sort, route?.params?.sellCarId]);

  const openSellModal = (car) => {
    setSelectedCar(car);
    setSoldPrice('');
    setSellError('');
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
    setExchangeErrors({});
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
    const cleanPrice = validatePrice(soldPrice);
    if (cleanPrice == null || cleanPrice <= 0) {
      setSellError('Enter the selling price, a number above 0');
      return;
    }
    setSellError('');

    try {
      const currentDate = new Date().toISOString();
      db.runSync(
        `UPDATE cars SET status = 'SOLD', sold_price = ?, sold_at = ? WHERE id = ?`,
        [cleanPrice, currentDate, selectedCar.id]
      );

      const soldCar = selectedCar;
      setModalVisible(false);
      loadCars();
      toast.show({
        message: `${soldCar.plate_number || soldCar.model_name || 'Car'} sold for ₹${cleanPrice.toLocaleString()}`,
        actionLabel: 'Undo',
        onAction: () => undoSale(soldCar.id),
      });
    } catch (error) {
      Alert.alert('Error', 'Failed to sell car. Please try again.');
    }
  };

  // Put a car sold a moment ago back in stock
  const undoSale = (carId) => {
    try {
      db.runSync(
        `UPDATE cars SET status = 'IN', sold_price = NULL, sold_at = NULL WHERE id = ?`,
        [carId]
      );
      loadCars();
      toast.show({ message: 'Sale undone. The car is back in stock.' });
    } catch (error) {
      Alert.alert('Error', 'Could not undo the sale. Find the car in the Sold tab and use Bring Back to Stock.');
    }
  };

  // Remove the car that came in through an exchange and bring the old car back
  const undoExchange = (oldCarId, newCarId) => {
    try {
      db.withTransactionSync(() => {
        db.runSync(`DELETE FROM car_custom_fields WHERE car_id = ?`, [newCarId]);
        db.runSync(`DELETE FROM cars WHERE id = ?`, [newCarId]);
        db.runSync(
          `UPDATE cars SET status = 'IN', sold_price = NULL, sold_at = NULL WHERE id = ?`,
          [oldCarId]
        );
      });
      loadCars();
      toast.show({ message: 'Exchange undone. The old car is back in stock.' });
    } catch (error) {
      Alert.alert('Error', 'Could not undo the exchange. Nothing was changed.');
    }
  };

  const exchangeCar = () => {
    const has = (id) => allFields.some((f) => f.id === id);
    const found = validateCarInput({
      plate: exchangePlateNumber,
      model: exchangeModelName,
      year: exchangeYear,
      price: exchangePrice,
      enabled: { plate: has('plate_number'), model: has('model_name'), year: has('year'), price: has('purchase_price') },
    });
    if (Object.keys(found).length > 0) {
      setExchangeErrors(found);
      return;
    }
    setExchangeErrors({});

    try {
      const currentDate = new Date().toISOString();

      // Sanitise all exchange inputs (OWASP M4)
      const cleanPrice = validatePrice(exchangePrice);
      const cleanPlate = sanitizeString(exchangePlateNumber);
      const cleanModel = sanitizeString(exchangeModelName);
      const cleanYear = validateYear(exchangeYear);
      const cleanOwnership = sanitizeString(exchangeOwnership);
      const cleanLoan = sanitizeString(exchangeLoan);

      // Both changes happen together. If anything fails, nothing is saved,
      // so the old car is never marked as exchanged without the new car being added.
      let newCarId = null;
      db.withTransactionSync(() => {
        db.runSync(
          `UPDATE cars SET status = 'EXCHANGED', sold_price = ?, sold_at = ? WHERE id = ?`,
          [cleanPrice, currentDate, selectedCar.id]
        );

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
            exchangeImageUri || null
          ]
        );

        // Save custom field values for the new car
        newCarId = result.lastInsertRowId;
        if (newCarId) {
          const customFields = allFields.filter(f => f.custom);
          customFields.forEach(field => {
            const value = sanitizeString(exchangeCustomFieldValues[field.id]);
            if (value) {
              saveCustomFieldValue(newCarId, field.id, value);
            }
          });
        }
      });

      const oldCar = selectedCar;
      setExchangeModalVisible(false);
      loadCars();
      toast.show({
        message: `${oldCar.plate_number || oldCar.model_name || 'Car'} exchanged`,
        actionLabel: 'Undo',
        onAction: () => undoExchange(oldCar.id, newCarId),
      });
    } catch (error) {
      Alert.alert('Error', 'Failed to exchange car. Nothing was changed. Please try again.');
    }
  };

  const carName = (c) => c.plate_number || c.model_name || 'Unknown car';

  // One sentence a screen reader can read for a whole car card
  const describeCar = (c) =>
    [
      carName(c),
      c.plate_number && c.model_name ? c.model_name : null,
      c.year ? String(c.year) : null,
      `₹${(c.purchase_price || 0).toLocaleString()}`,
      `${getDaysInStock(c.created_at, null)} days in stock`,
    ]
      .filter(Boolean)
      .join(', ');

  // Days in stock, coloured by age: green up to 30 days, gold up to 60, red after that
  const renderAgeChip = (item, compact = false) => {
    if (!item.created_at) return null;
    const days = getDaysInStock(item.created_at, null);
    const age = getStockAge(days, theme);
    return (
      <View
        style={[
          styles.metaBadge,
          { backgroundColor: age.bg, alignSelf: 'flex-start' },
          compact && { paddingHorizontal: 8, paddingVertical: 4 },
        ]}
      >
        <MaterialCommunityIcons name="clock-outline" size={compact ? 12 : 14} color={age.fg} />
        <Text style={[styles.metaBadgeText, { color: age.fg, fontWeight: 'bold', fontSize: compact ? 12 : 14 }]}>
          {compact ? `${days} days` : `${days} days in stock`}
        </Text>
      </View>
    );
  };

  // Search and sort. Sorting by days in stock puts the slowest cars first.
  const SORTS = [
    { label: 'Newest first', compare: (a, b) => new Date(b.created_at) - new Date(a.created_at) },
    { label: 'Longest in stock', compare: (a, b) => new Date(a.created_at) - new Date(b.created_at) },
    { label: 'Price: high to low', compare: (a, b) => (b.purchase_price || 0) - (a.purchase_price || 0) },
    { label: 'Price: low to high', compare: (a, b) => (a.purchase_price || 0) - (b.purchase_price || 0) },
  ];
  const visibleCars = useMemo(
    () => cars.filter((c) => matchesQuery(c, query)).sort(SORTS[sortIndex].compare),
    [cars, query, sortIndex]
  );

  const exchangeErrorStyle = { color: theme.loss, fontSize: 13, marginBottom: 8 };

  const openCarDetail = (car) => {
    navigation.navigate('CarDetail', { car, onRefresh: loadCars });
  };

  // ── Full Card Layout ──────────────────────────────────────────────────
  const renderFullCard = ({ item }) => {
    return (
      <TouchableOpacity
        style={styles.carCardFull}
        accessibilityRole="button"
        accessibilityLabel={describeCar(item)}
        accessibilityHint="Opens the car details"
        accessibilityActions={[
          { name: 'sell', label: 'Sell' },
          { name: 'exchange', label: 'Exchange' },
        ]}
        onAccessibilityAction={(e) => {
          if (e.nativeEvent.actionName === 'sell') openSellModal(item);
          if (e.nativeEvent.actionName === 'exchange') openExchangeModal(item);
        }}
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
            {renderAgeChip(item)}
          </View>

          <Text style={styles.carPrice}>
            ₹{item.purchase_price ? item.purchase_price.toLocaleString() : '0'}
          </Text>

          <View style={styles.actionButtons}>
            <TouchableOpacity
              style={styles.exchangeButton}
              accessibilityRole="button"
              accessibilityLabel={`Exchange ${carName(item)}`}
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
              accessibilityRole="button"
              accessibilityLabel={`Sell ${carName(item)}`}
              onPress={(e) => {
                e.stopPropagation();
                openSellModal(item);
              }}
            >
              <Text style={styles.sellButtonText}>Sell</Text>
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
        accessibilityRole="button"
        accessibilityLabel={describeCar(item)}
        accessibilityHint="Opens the car details"
        accessibilityActions={[
          { name: 'sell', label: 'Sell' },
          { name: 'exchange', label: 'Exchange' },
        ]}
        onAccessibilityAction={(e) => {
          if (e.nativeEvent.actionName === 'sell') openSellModal(item);
          if (e.nativeEvent.actionName === 'exchange') openExchangeModal(item);
        }}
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
          {renderAgeChip(item, true)}

          <Text style={styles.carPriceCompact}>
            ₹{item.purchase_price ? item.purchase_price.toLocaleString() : '0'}
          </Text>

          <View style={styles.actionButtonsCompact}>
            <TouchableOpacity
              style={styles.exchangeButtonCompact}
              accessibilityRole="button"
              accessibilityLabel={`Exchange ${carName(item)}`}
              onPress={(e) => {
                e.stopPropagation();
                openExchangeModal(item);
              }}
            >
              <MaterialCommunityIcons name="swap-horizontal" size={16} color={theme.textPrimary} />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.sellButtonCompact}
              accessibilityRole="button"
              accessibilityLabel={`Sell ${carName(item)}`}
              onPress={(e) => {
                e.stopPropagation();
                openSellModal(item);
              }}
            >
              <Text style={styles.sellButtonTextCompact}>Sell</Text>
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
        accessibilityRole="button"
        accessibilityLabel={describeCar(item)}
        accessibilityHint="Opens the car details"
        accessibilityActions={[
          { name: 'sell', label: 'Sell' },
          { name: 'exchange', label: 'Exchange' },
        ]}
        onAccessibilityAction={(e) => {
          if (e.nativeEvent.actionName === 'sell') openSellModal(item);
          if (e.nativeEvent.actionName === 'exchange') openExchangeModal(item);
        }}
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

          {renderAgeChip(item, true)}

          <Text style={styles.carPriceGrid}>
            ₹{item.purchase_price ? item.purchase_price.toLocaleString() : '0'}
          </Text>

          <View style={styles.actionButtonsGrid}>
            <TouchableOpacity
              style={styles.exchangeButtonGrid}
              accessibilityRole="button"
              accessibilityLabel={`Exchange ${carName(item)}`}
              onPress={(e) => {
                e.stopPropagation();
                openExchangeModal(item);
              }}
            >
              <MaterialCommunityIcons name="swap-horizontal" size={14} color={theme.textPrimary} />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.sellButtonGrid}
              accessibilityRole="button"
              accessibilityLabel={`Sell ${carName(item)}`}
              onPress={(e) => {
                e.stopPropagation();
                openSellModal(item);
              }}
            >
              <Text style={styles.sellButtonTextGrid}>Sell</Text>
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
              <MaterialCommunityIcons name="car" size={30} color={theme.onAccent} />
            </View>
            <View style={styles.totalCardContent}>
              <Text style={styles.totalLabel}>Total In-Stock Value</Text>
              <Text style={styles.totalValue}>₹{totalValue.toLocaleString()}</Text>
              <Text style={styles.totalCount}>{cars.length} Cars Available</Text>
            </View>
          </View>

          {/* Search and sort */}
          {cars.length > 0 && (
            <SearchSortBar
              query={query}
              onChangeQuery={setQuery}
              sortLabel={SORTS[sortIndex].label}
              onCycleSort={() => setSortIndex((i) => (i + 1) % SORTS.length)}
            />
          )}

          {/* Layout Toggle */}
          <LayoutToggle layoutMode={layoutMode} onChangeLayout={changeLayout} />

          {/* Car List */}
          {loadError ? (
            <EmptyState
              icon="alert-circle-outline"
              title="Couldn't load your cars"
              subtitle="Your cars are safe. Something went wrong while reading them."
              buttonText="Try again"
              buttonIcon="refresh"
              onButtonPress={loadCars}
            />
          ) : cars.length === 0 ? (
            <EmptyState
              icon="car"
              title="No cars in stock"
              subtitle="Add your first vehicle to get started"
              buttonText="Add First Car"
              onButtonPress={() => navigation.navigate('AddTab')}
            />
          ) : visibleCars.length === 0 ? (
            <EmptyState
              icon="magnify"
              title="No cars match your search"
              subtitle={`Nothing in stock matches "${query}".`}
              buttonText="Clear search"
              buttonIcon="close"
              onButtonPress={() => setQuery('')}
            />
          ) : (
            <FlatList
              data={visibleCars}
              keyboardShouldPersistTaps="handled"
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
                <MaterialCommunityIcons name="cash" size={46} color={theme.accentText} style={{ alignSelf: 'center', marginBottom: 16 }} />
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
                    onChangeText={(v) => { setSoldPrice(v); setSellError(''); }}
                    keyboardType="numeric"
                  />
                </View>

                {sellError ? (
                  <Text style={{ color: theme.loss, fontSize: 13, marginBottom: 12 }}>{sellError}</Text>
                ) : null}

                {validatePrice(soldPrice) != null && (
                  <View style={[styles.profitPreview, {
                    backgroundColor: (validatePrice(soldPrice) - (selectedCar?.purchase_price || 0)) >= 0
                      ? theme.successButton
                      : theme.dangerButton
                  }]}>
                    <Text style={styles.profitPreviewText}>
                      {(validatePrice(soldPrice) - (selectedCar?.purchase_price || 0)) >= 0 ? 'Profit' : 'Loss'}:
                      {' '}₹{Math.abs(validatePrice(soldPrice) - (selectedCar?.purchase_price || 0)).toLocaleString()}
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
                      <MaterialCommunityIcons name="swap-horizontal" size={46} color={theme.accentText} style={{ marginBottom: 16 }} />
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
                        <MaterialCommunityIcons name="cash" size={16} color={theme.accentText} />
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
                      <TouchableOpacity style={styles.photoButtonSmall} onPress={takeExchangePhoto} accessibilityRole="button" accessibilityLabel="Take a photo with the camera">
                        <MaterialCommunityIcons name="camera" size={24} color={theme.onAccent} />
                      </TouchableOpacity>
                      <TouchableOpacity style={styles.photoButtonSmall} onPress={pickExchangeImage} accessibilityRole="button" accessibilityLabel="Choose a photo from the gallery">
                        <MaterialCommunityIcons name="image-multiple" size={24} color={theme.onAccent} />
                      </TouchableOpacity>
                    </View>

                    <View style={styles.exchangeForm}>
                      {/* Render all fields EXCEPT purchase_price */}
                      {allFields.filter(f => f.id !== 'purchase_price').map((field) => {
                        if (field.id === 'plate_number') {
                          return (
                            <React.Fragment key={field.id}>
                              <TextInput
                                style={styles.exchangeInput}
                                placeholder={`New Car ${field.label}`}
                                placeholderTextColor={theme.textSecondary}
                                value={exchangePlateNumber}
                                onChangeText={(v) => { setExchangePlateNumber(v); setExchangeErrors((p) => ({ ...p, vehicle: undefined })); }}
                                autoCapitalize="characters"
                                autoCorrect={false}
                              />
                              {exchangeErrors.vehicle ? <Text style={exchangeErrorStyle}>{exchangeErrors.vehicle}</Text> : null}
                            </React.Fragment>
                          );
                        }
                        if (field.id === 'model_name') {
                          return (
                            <React.Fragment key={field.id}>
                              <TextInput
                                style={styles.exchangeInput}
                                placeholder={`New Car ${field.label}`}
                                placeholderTextColor={theme.textSecondary}
                                value={exchangeModelName}
                                onChangeText={(v) => { setExchangeModelName(v); setExchangeErrors((p) => ({ ...p, vehicle: undefined })); }}
                              />
                              {exchangeErrors.vehicle ? <Text style={exchangeErrorStyle}>{exchangeErrors.vehicle}</Text> : null}
                            </React.Fragment>
                          );
                        }
                        if (field.id === 'year') {
                          return (
                            <React.Fragment key={field.id}>
                              <TextInput
                                style={styles.exchangeInput}
                                placeholder={field.label}
                                placeholderTextColor={theme.textSecondary}
                                value={exchangeYear}
                                onChangeText={(v) => { setExchangeYear(v); setExchangeErrors((p) => ({ ...p, year: undefined })); }}
                                keyboardType="numeric"
                                maxLength={4}
                              />
                              {exchangeErrors.year ? <Text style={exchangeErrorStyle}>{exchangeErrors.year}</Text> : null}
                            </React.Fragment>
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
                            accessibilityRole="button"
                            accessibilityState={{ selected: exchangeOwnership === option }}
                            accessibilityLabel={`Owner: ${option}`}
                                    style={[{
                                      flex: 1,
                                      backgroundColor: exchangeOwnership === option ? theme.primaryAccent : theme.primaryBg,
                                      minHeight: 48,
                                      justifyContent: 'center',
                                      borderRadius: 10,
                                      alignItems: 'center',
                                      borderWidth: 1,
                                      borderColor: exchangeOwnership === option ? theme.primaryAccent : theme.border,
                                    }]}
                                    onPress={() => setExchangeOwnership(option)}
                                  >
                                    <Text style={{
                                      color: exchangeOwnership === option ? theme.onAccent : theme.textPrimary,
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
                            accessibilityRole="button"
                            accessibilityState={{ selected: exchangeLoan === option }}
                            accessibilityLabel={`Loan: ${option}`}
                                    style={[{
                                      flex: 1,
                                      backgroundColor: exchangeLoan === option ? theme.primaryAccent : theme.primaryBg,
                                      minHeight: 48,
                                      justifyContent: 'center',
                                      borderRadius: 10,
                                      alignItems: 'center',
                                      borderWidth: 1,
                                      borderColor: exchangeLoan === option ? theme.primaryAccent : theme.border,
                                    }]}
                                    onPress={() => setExchangeLoan(option)}
                                  >
                                    <Text style={{
                                      color: exchangeLoan === option ? theme.onAccent : theme.textPrimary,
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
                            onChangeText={(v) => { setExchangePrice(v); setExchangeErrors((p) => ({ ...p, price: undefined })); }}
                            keyboardType="numeric"
                          />
                          {exchangeErrors.price ? <Text style={exchangeErrorStyle}>{exchangeErrors.price}</Text> : null}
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