import React, { useState, useEffect, useMemo } from 'react';
import { View, Text, FlatList, Image, TouchableOpacity, Modal, TextInput, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { db, formatDate, getDaysInStock } from '../db/database';
import { useTheme } from '../utils/ThemeContext';
import { formatNumber } from '../utils/helpers';
import LayoutToggle, { useLayoutMode } from '../components/LayoutToggle';
import EmptyState from '../components/EmptyState';
import { createSharedStyles } from '../styles/sharedStyles';
import { createSoldCarsStyles } from '../styles/soldCarsStyles';
import { validatePrice } from '../utils/validation';
import GradientBackground from '../components/GradientBackground';
import { useToast } from '../components/Toast';
import SearchSortBar from '../components/SearchSortBar';
import { matchesQuery } from '../utils/helpers';

export default function SoldCarsScreen({ navigation }) {
  const { theme } = useTheme();
  const toast = useToast();
  const styles = useMemo(() => ({ ...createSharedStyles(theme), ...createSoldCarsStyles(theme) }), [theme]);

  const [soldCars, setSoldCars] = useState([]);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [totalProfit, setTotalProfit] = useState(0);
  const [selectedCar, setSelectedCar] = useState(null);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [newSoldPrice, setNewSoldPrice] = useState('');
  const [actionMenuVisible, setActionMenuVisible] = useState(false);
  const [layoutMode, changeLayout] = useLayoutMode('sold_cars_layout');
  const [loadError, setLoadError] = useState(false);
  const [query, setQuery] = useState('');
  const [sortIndex, setSortIndex] = useState(0);

  const loadSoldCars = () => {
    try {
      const cars = db.getAllSync(
        `SELECT * FROM cars WHERE status IN ('SOLD', 'EXCHANGED') ORDER BY COALESCE(sold_at, created_at) DESC`
      );
      setSoldCars(cars);

      // Only count actual SOLD cars for revenue/profit (not exchanges)
      const totals = db.getFirstSync(
        `SELECT SUM(sold_price) as revenue, SUM(sold_price - purchase_price) as profit 
         FROM cars WHERE status = 'SOLD'`
      );

      setTotalRevenue(totals?.revenue || 0);
      setTotalProfit(totals?.profit || 0);
      setLoadError(false);
    } catch (error) {
      setLoadError(true);
    }
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', loadSoldCars);
    return unsubscribe;
  }, [navigation]);

  const openActionMenu = (car) => {
    setSelectedCar(car);
    setActionMenuVisible(true);
  };

  // One sentence a screen reader can read for a whole sold-car card
  const describeSold = (c) => {
    const name = c.plate_number || c.model_name || 'Unknown car';
    if (c.status === 'EXCHANGED') return `${name}, exchanged`;
    const profit = (c.sold_price || 0) - (c.purchase_price || 0);
    return `${name}, sold for ₹${(c.sold_price || 0).toLocaleString()}, ${profit >= 0 ? 'profit' : 'loss'} of ₹${Math.abs(profit).toLocaleString()}`;
  };

  const openCarDetail = (car) => {
    navigation.navigate('CarDetail', { car, onRefresh: loadSoldCars });
  };

  // Always-visible button for Edit price, Bring back and Delete
  const renderMoreButton = (item) => (
    <TouchableOpacity
      style={{
        position: 'absolute',
        top: 8,
        right: 8,
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: theme.cardBg,
        borderWidth: 1,
        borderColor: theme.border,
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 2,
      }}
      onPress={() => openActionMenu(item)}
      hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}
      accessibilityRole="button"
      accessibilityLabel={`More actions for ${item.plate_number || item.model_name || 'this car'}`}
    >
      <MaterialCommunityIcons name="dots-vertical" size={22} color={theme.textPrimary} />
    </TouchableOpacity>
  );

  const openEditModal = () => {
    setNewSoldPrice(selectedCar?.sold_price?.toString() || '');
    setActionMenuVisible(false);
    setEditModalVisible(true);
  };

  const updateSoldPrice = () => {
    if (!newSoldPrice) {
      Alert.alert('Error', 'Please enter a valid price');
      return;
    }

    const cleanPrice = validatePrice(newSoldPrice);
    if (cleanPrice == null) {
      Alert.alert('Error', 'Please enter a valid numeric price');
      return;
    }

    try {
      const carId = selectedCar.id;
      const oldPrice = selectedCar.sold_price;
      db.runSync(
        `UPDATE cars SET sold_price = ? WHERE id = ?`,
        [cleanPrice, carId]
      );

      setEditModalVisible(false);
      loadSoldCars();
      toast.show({
        message: `Sale price changed to ₹${cleanPrice.toLocaleString()}`,
        actionLabel: 'Undo',
        onAction: () => {
          try {
            db.runSync(`UPDATE cars SET sold_price = ? WHERE id = ?`, [oldPrice, carId]);
            loadSoldCars();
          } catch (error) {
            Alert.alert('Error', 'Could not undo. Please edit the price again.');
          }
        },
      });
    } catch (error) {
      Alert.alert('Error', 'Failed to update price. Please try again.');
    }
  };

  const bringBackToStock = () => {
    Alert.alert(
      'Bring Back to Stock',
      'Are you sure you want to move this car back to in-stock?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm',
          onPress: () => {
            try {
              const { id, status, sold_price, sold_at } = selectedCar;
              db.runSync(
                `UPDATE cars SET status = 'IN', sold_price = NULL, sold_at = NULL WHERE id = ?`,
                [id]
              );

              setActionMenuVisible(false);
              loadSoldCars();
              toast.show({
                message: 'Car moved back to stock',
                actionLabel: 'Undo',
                onAction: () => {
                  try {
                    db.runSync(
                      `UPDATE cars SET status = ?, sold_price = ?, sold_at = ? WHERE id = ?`,
                      [status, sold_price, sold_at, id]
                    );
                    loadSoldCars();
                  } catch (error) {
                    Alert.alert('Error', 'Could not undo. Please sell the car again from the Cars tab.');
                  }
                },
              });
            } catch (error) {
              Alert.alert('Error', 'Failed to move car. Please try again.');
            }
          }
        }
      ]
    );
  };

  const deleteCar = () => {
    Alert.alert(
      'Delete Car',
      'Are you sure you want to permanently delete this car record?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            try {
              db.runSync(`DELETE FROM cars WHERE id = ?`, [selectedCar.id]);
              setActionMenuVisible(false);
              loadSoldCars();
              toast.show({ message: 'Car deleted' });
            } catch (error) {
              Alert.alert('Error', 'Failed to delete car. Please try again.');
            }
          }
        }
      ]
    );
  };

  // ── Full Card Layout ──────────────────────────────────────────────────
  const renderFullCard = ({ item }) => {
    const isExchanged = item.status === 'EXCHANGED';
    const profit = isExchanged ? 0 : (item.sold_price || 0) - (item.purchase_price || 0);
    const isProfit = profit >= 0;

    return (
      <TouchableOpacity
        style={styles.carCardFull}
        accessibilityRole="button"
        accessibilityLabel={describeSold(item)}
        accessibilityHint="Opens the car details"
        accessibilityActions={[{ name: 'more', label: 'More actions' }]}
        onAccessibilityAction={() => openActionMenu(item)}
        onPress={() => openCarDetail(item)}
        onLongPress={() => openActionMenu(item)}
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
          {isExchanged && (
            <View style={styles.exchangeTag}>
              <MaterialCommunityIcons name="swap-horizontal" size={12} color={theme.onAccent} />
              <Text style={styles.exchangeTagText}>Exchanged</Text>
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
            {item.created_at && (
              <View style={styles.metaBadge}>
                <MaterialCommunityIcons name="inbox-arrow-down" size={13} color={theme.textSecondary} />
                <Text style={styles.metaBadgeText}>Added: {formatDate(item.created_at)}</Text>
              </View>
            )}
          </View>
          <View style={styles.carMetaRow}>
            {item.sold_at && (
              <View style={styles.metaBadge}>
                <MaterialCommunityIcons name={isExchanged ? 'swap-horizontal' : 'cash'} size={13} color={theme.textSecondary} />
                <Text style={styles.metaBadgeText}>
                  {isExchanged ? 'Exchanged' : 'Sold'}: {formatDate(item.sold_at)}
                </Text>
              </View>
            )}
            {item.created_at && item.sold_at && (
              <View style={[styles.metaBadge, { backgroundColor: theme.primaryAccent }]}>
                <MaterialCommunityIcons name="timer-outline" size={13} color={theme.onAccent} />
                <Text style={[styles.metaBadgeText, { color: theme.onAccent }]}>
                  {getDaysInStock(item.created_at, item.sold_at)} days
                </Text>
              </View>
            )}
          </View>

          {isExchanged ? (
            <View style={styles.exchangeInfoBadge}>
              <MaterialCommunityIcons name="swap-horizontal" size={14} color={theme.onAccent} />
              <Text style={styles.exchangeInfoText}>Exchanged — No Revenue</Text>
            </View>
          ) : (
            <>
              <View style={styles.priceRow}>
                <View style={styles.priceItem}>
                  <Text style={styles.priceLabel}>Purchase</Text>
                  <Text style={styles.purchasePrice}>
                    ₹{item.purchase_price ? item.purchase_price.toLocaleString() : '0'}
                  </Text>
                </View>

                <View style={styles.priceArrow}>
                  <MaterialCommunityIcons name="arrow-right" size={18} color={theme.textSecondary} />
                </View>

                <View style={styles.priceItem}>
                  <Text style={styles.priceLabel}>Sold</Text>
                  <Text style={styles.soldPrice}>
                    ₹{item.sold_price ? item.sold_price.toLocaleString() : '0'}
                  </Text>
                </View>
              </View>

              <View style={[styles.profitBadge, { backgroundColor: isProfit ? theme.profitFill : theme.lossFill }]}>
                <MaterialCommunityIcons name={isProfit ? 'trending-up' : 'trending-down'} size={14} color="#FFFFFF" />
                <Text style={styles.profitText}>
                  {isProfit ? 'Profit' : 'Loss'}: {isProfit ? '+' : ''}₹{profit.toLocaleString()}
                </Text>
              </View>
            </>
          )}
        </View>
        {renderMoreButton(item)}
      </TouchableOpacity>
    );
  };

  // ── Compact Card Layout ───────────────────────────────────────────────
  const renderCompactCard = ({ item }) => {
    const isExchanged = item.status === 'EXCHANGED';
    const profit = isExchanged ? 0 : (item.sold_price || 0) - (item.purchase_price || 0);
    const isProfit = profit >= 0;

    return (
      <TouchableOpacity
        style={styles.carCardCompact}
        accessibilityRole="button"
        accessibilityLabel={describeSold(item)}
        accessibilityHint="Opens the car details"
        accessibilityActions={[{ name: 'more', label: 'More actions' }]}
        onAccessibilityAction={() => openActionMenu(item)}
        onPress={() => openCarDetail(item)}
        onLongPress={() => openActionMenu(item)}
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
          <Text style={[styles.carTitleCompact, { marginRight: 40 }]} numberOfLines={1}>
            {item.plate_number || item.model_name || 'Unknown Car'}
          </Text>
          {item.model_name && item.plate_number && (
            <Text style={styles.carSubtitleCompact} numberOfLines={1}>{item.model_name}</Text>
          )}

          {isExchanged ? (
            <View style={styles.exchangeTagCompact}>
              <MaterialCommunityIcons name="swap-horizontal" size={12} color={theme.onAccent} />
              <Text style={styles.exchangeTagTextCompact}>Exchanged</Text>
            </View>
          ) : (
            <>
              <View style={styles.compactPriceRow}>
                <Text style={styles.compactPurchasePrice}>
                  ₹{item.purchase_price ? item.purchase_price.toLocaleString() : '0'}
                </Text>
                <MaterialCommunityIcons name="arrow-right" size={13} color={theme.textSecondary} style={{ marginHorizontal: 4 }} />
                <Text style={styles.compactSoldPrice}>
                  ₹{item.sold_price ? item.sold_price.toLocaleString() : '0'}
                </Text>
              </View>

              <View style={[styles.profitBadgeCompact, { backgroundColor: isProfit ? theme.profitFill : theme.lossFill }]}>
                <MaterialCommunityIcons name={isProfit ? 'trending-up' : 'trending-down'} size={12} color="#FFFFFF" />
                <Text style={styles.profitTextCompact}>
                  {isProfit ? '+' : ''}₹{profit.toLocaleString()}
                </Text>
              </View>
            </>
          )}
        </View>
        {renderMoreButton(item)}
      </TouchableOpacity>
    );
  };

  // ── Grid Card Layout ──────────────────────────────────────────────────
  const renderGridCard = ({ item }) => {
    const isExchanged = item.status === 'EXCHANGED';
    const profit = isExchanged ? 0 : (item.sold_price || 0) - (item.purchase_price || 0);
    const isProfit = profit >= 0;

    return (
      <TouchableOpacity
        style={styles.carCardGrid}
        accessibilityRole="button"
        accessibilityLabel={describeSold(item)}
        accessibilityHint="Opens the car details"
        accessibilityActions={[{ name: 'more', label: 'More actions' }]}
        onAccessibilityAction={() => openActionMenu(item)}
        onPress={() => openCarDetail(item)}
        onLongPress={() => openActionMenu(item)}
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

          {isExchanged ? (
            <View style={styles.exchangeTagGrid}>
              <MaterialCommunityIcons name="swap-horizontal" size={10} color={theme.onAccent} />
              <Text style={styles.exchangeTagTextGrid}>Exchanged</Text>
            </View>
          ) : (
            <>
              <Text style={styles.carPriceGrid}>
                ₹{item.sold_price ? item.sold_price.toLocaleString() : '0'}
              </Text>

              <View style={[styles.profitBadgeGrid, { backgroundColor: isProfit ? theme.profitFill : theme.lossFill }]}>
                <MaterialCommunityIcons name={isProfit ? 'trending-up' : 'trending-down'} size={11} color="#FFFFFF" />
                <Text style={styles.profitTextGrid}>
                  {isProfit ? '+' : ''}₹{profit.toLocaleString()}
                </Text>
              </View>
            </>
          )}
        </View>
        {renderMoreButton(item)}
      </TouchableOpacity>
    );
  };

  // Search and sort
  const saleProfit = (c) => (c.status === 'EXCHANGED' ? 0 : (c.sold_price || 0) - (c.purchase_price || 0));
  const SORTS = [
    { label: 'Recently sold', compare: (a, b) => new Date(b.sold_at || b.created_at) - new Date(a.sold_at || a.created_at) },
    { label: 'Highest profit', compare: (a, b) => saleProfit(b) - saleProfit(a) },
    { label: 'Lowest profit', compare: (a, b) => saleProfit(a) - saleProfit(b) },
    { label: 'Sold price: high to low', compare: (a, b) => (b.sold_price || 0) - (a.sold_price || 0) },
  ];
  const visibleSoldCars = useMemo(
    () => soldCars.filter((c) => matchesQuery(c, query)).sort(SORTS[sortIndex].compare),
    [soldCars, query, sortIndex]
  );

  // Exchanges are not sales, so they are left out of the sale counts and averages
  const soldCount = soldCars.filter((c) => c.status === 'SOLD').length;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.primaryBg }} edges={['top']}>
      <GradientBackground>
        <View style={styles.container}>
          {/* Summary Cards */}
          <View style={styles.summaryContainer}>
            <View style={styles.summaryCard}>
              <View style={styles.summaryCardIcon}>
                <MaterialCommunityIcons name="cash" size={24} color={theme.onAccent} />
              </View>
              <Text style={styles.summaryLabel}>Total Revenue</Text>
              <Text style={styles.summaryValue}>₹{totalRevenue.toLocaleString()}</Text>
            </View>

            <View style={[styles.summaryCard, {
              backgroundColor: totalProfit >= 0 ? theme.successButton : theme.dangerButton
            }]}>
              <View style={styles.summaryCardIcon}>
                <MaterialCommunityIcons name={totalProfit >= 0 ? 'trending-up' : 'trending-down'} size={24} color="#FFFFFF" />
              </View>
              <Text style={[styles.summaryLabel, { color: '#FFFFFF' }]}>Profit from Sales</Text>
              <Text style={[styles.summaryValue, { color: '#FFFFFF' }]}>
                {totalProfit >= 0 ? '+' : ''}₹{totalProfit.toLocaleString()}
              </Text>
            </View>
          </View>

          {/* Stats Bar */}
          <View style={styles.statsBar}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{soldCount}</Text>
              <Text style={styles.statLabel}>Cars Sold</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>
                ₹{soldCount > 0 ? formatNumber(Math.round(totalRevenue / soldCount)) : '0'}
              </Text>
              <Text style={styles.statLabel}>Avg. Sale Price</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>
                ₹{soldCount > 0 ? formatNumber(Math.round(totalProfit / soldCount)) : '0'}
              </Text>
              <Text style={styles.statLabel}>Avg. Profit</Text>
            </View>
          </View>

          {/* Search and sort */}
          {soldCars.length > 0 && (
            <SearchSortBar
              query={query}
              onChangeQuery={setQuery}
              sortLabel={SORTS[sortIndex].label}
              onCycleSort={() => setSortIndex((i) => (i + 1) % SORTS.length)}
            />
          )}

          {/* Layout Toggle */}
          <LayoutToggle layoutMode={layoutMode} onChangeLayout={changeLayout} />

          {/* Sold Cars List */}
          {loadError ? (
            <EmptyState
              icon="alert-circle-outline"
              title="Couldn't load sold cars"
              subtitle="Your cars are safe. Something went wrong while reading them."
              buttonText="Try again"
              buttonIcon="refresh"
              onButtonPress={loadSoldCars}
            />
          ) : soldCars.length === 0 ? (
            <EmptyState
              icon="chart-bar"
              title="No cars sold yet"
              subtitle="Sell your first car to see it here"
              buttonText="View In-Stock Cars"
              onButtonPress={() => navigation.navigate('CarsTab')}
            />
          ) : visibleSoldCars.length === 0 ? (
            <EmptyState
              icon="magnify"
              title="No cars match your search"
              subtitle={`Nothing sold matches "${query}".`}
              buttonText="Clear search"
              buttonIcon="close"
              onButtonPress={() => setQuery('')}
            />
          ) : (
            <FlatList
              data={visibleSoldCars}
              keyboardShouldPersistTaps="handled"
              renderItem={layoutMode === 'full' ? renderFullCard : layoutMode === 'compact' ? renderCompactCard : renderGridCard}
              keyExtractor={item => item.id.toString()}
              contentContainerStyle={styles.listContent}
              showsVerticalScrollIndicator={false}
              numColumns={layoutMode === 'grid' ? 2 : 1}
              key={layoutMode}
            />
          )}

          {/* Action Menu Modal */}
          <Modal
            visible={actionMenuVisible}
            transparent={true}
            animationType="fade"
            onRequestClose={() => setActionMenuVisible(false)}
          >
            <TouchableOpacity
              style={styles.modalOverlay}
              activeOpacity={1}
              onPress={() => setActionMenuVisible(false)}
            >
              <View style={styles.actionMenuContent}>
                <Text style={styles.actionMenuTitle}>
                  {selectedCar?.plate_number || selectedCar?.model_name}
                </Text>

                <TouchableOpacity
                  style={styles.actionMenuItem}
                  onPress={openEditModal}
                >
                  <MaterialCommunityIcons name="pencil" size={24} color={theme.textPrimary} style={{ marginRight: 15 }} />
                  <Text style={styles.actionMenuText}>Edit Sale Price</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.actionMenuItem}
                  onPress={bringBackToStock}
                >
                  <MaterialCommunityIcons name="undo" size={24} color={theme.textPrimary} style={{ marginRight: 15 }} />
                  <Text style={styles.actionMenuText}>Bring Back to Stock</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.actionMenuItem, styles.actionMenuItemDanger]}
                  onPress={deleteCar}
                >
                  <MaterialCommunityIcons name="delete" size={24} color={theme.loss} style={{ marginRight: 15 }} />
                  <Text style={[styles.actionMenuText, styles.actionMenuTextDanger]}>Delete Car</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.actionMenuCancel}
                  onPress={() => setActionMenuVisible(false)}
                >
                  <Text style={styles.actionMenuCancelText}>Cancel</Text>
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          </Modal>

          {/* Edit Sale Price Modal */}
          <Modal
            visible={editModalVisible}
            transparent={true}
            animationType="slide"
            onRequestClose={() => setEditModalVisible(false)}
          >
            <View style={styles.modalOverlay}>
              <View style={styles.editModalContent}>
                <MaterialCommunityIcons name="pencil" size={46} color={theme.accentText} style={{ alignSelf: 'center', marginBottom: 16 }} />
                <Text style={styles.modalTitle}>Edit Sale Price</Text>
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
                  <Text style={styles.inputLabel}>New Sold Price (₹)</Text>
                  <TextInput
                    style={styles.modalInput}
                    placeholder="Enter new selling price"
                    placeholderTextColor={theme.textSecondary}
                    value={newSoldPrice}
                    onChangeText={setNewSoldPrice}
                    keyboardType="numeric"
                  />
                </View>

                {newSoldPrice && (
                  <View style={[styles.profitPreview, {
                    backgroundColor: (parseInt(newSoldPrice) - (selectedCar?.purchase_price || 0)) >= 0
                      ? theme.successButton
                      : theme.dangerButton
                  }]}>
                    <Text style={styles.profitPreviewText}>
                      {(parseInt(newSoldPrice) - (selectedCar?.purchase_price || 0)) >= 0 ? 'Profit' : 'Loss'}:
                      {' '}₹{Math.abs(parseInt(newSoldPrice) - (selectedCar?.purchase_price || 0)).toLocaleString()}
                    </Text>
                  </View>
                )}

                <View style={styles.modalButtons}>
                  <TouchableOpacity
                    style={styles.cancelButton}
                    onPress={() => setEditModalVisible(false)}
                  >
                    <Text style={styles.cancelButtonText}>Cancel</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.confirmButton}
                    onPress={updateSoldPrice}
                  >
                    <Text style={styles.confirmButtonText}>Update Price</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </Modal>
        </View>
      </GradientBackground>
    </SafeAreaView>
  );
}