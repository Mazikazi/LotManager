import React, { useState, useEffect, useRef } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, SectionList, ScrollView, PanResponder } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { db, getDaysInStock } from '../db/database';
import { useTheme } from '../utils/ThemeContext';
import { formatNumber } from '../utils/helpers';
import { createShadow } from '../utils/spacing';
import logger from '../utils/logger';
import GradientBackground from '../components/GradientBackground';

export default function ProfitBreakdownScreen({ navigation }) {
  const { theme } = useTheme();
  const styles = createStyles(theme);

  const [soldCars, setSoldCars] = useState([]);
  const [exchangedCars, setExchangedCars] = useState([]);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [totalCost, setTotalCost] = useState(0);
  const [totalProfit, setTotalProfit] = useState(0);
  const [exchangeImpact, setExchangeImpact] = useState(0);
  const [analytics, setAnalytics] = useState({
    roi: 0,
    avgProfit: 0,
    avgTimeToSell: 0,
    profitCount: 0,
    lossCount: 0,
    bestDeal: null,
    worstDeal: null,
    monthlyData: [],
  });
  const [activeTab, setActiveTab] = useState('overview'); // overview, cars, monthly, exchanges

  const TABS = ['overview', 'cars', 'monthly', 'exchanges'];

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gestureState) => {
        // Only capture horizontal swipes (dx > dy, and meaningful distance)
        return Math.abs(gestureState.dx) > Math.abs(gestureState.dy) && Math.abs(gestureState.dx) > 20;
      },
      onPanResponderRelease: (_, gestureState) => {
        const SWIPE_THRESHOLD = 50;
        if (gestureState.dx < -SWIPE_THRESHOLD) {
          // Swipe left → next tab
          setActiveTab(prev => {
            const idx = TABS.indexOf(prev);
            return idx < TABS.length - 1 ? TABS[idx + 1] : prev;
          });
        } else if (gestureState.dx > SWIPE_THRESHOLD) {
          // Swipe right → previous tab
          setActiveTab(prev => {
            const idx = TABS.indexOf(prev);
            return idx > 0 ? TABS[idx - 1] : prev;
          });
        }
      },
    })
  ).current;

  const loadProfitData = () => {
    try {
      // Get all SOLD cars
      const cars = db.getAllSync(
        `SELECT id, plate_number, model_name, year, purchase_price, sold_price, created_at, sold_at 
         FROM cars WHERE status = 'SOLD' ORDER BY sold_at DESC`
      );
      setSoldCars(cars);

      // Get exchanged cars (sold_price = exchange value)
      const exchanges = db.getAllSync(
        `SELECT id, plate_number, model_name, year, purchase_price, sold_price, created_at, sold_at 
         FROM cars WHERE status = 'EXCHANGED' ORDER BY sold_at DESC`
      );
      setExchangedCars(exchanges);

      // Calculate totals
      const totals = db.getFirstSync(
        `SELECT 
          SUM(purchase_price) as total_cost,
          SUM(sold_price) as total_revenue,
          SUM(sold_price - purchase_price) as total_profit 
         FROM cars WHERE status = 'SOLD'`
      );

      const cost = totals?.total_cost || 0;
      const revenue = totals?.total_revenue || 0;
      const soldProfit = totals?.total_profit || 0;

      // Calculate exchange impact (sold_price - purchase_price for exchanged cars)
      const exchangeTotals = db.getFirstSync(
        `SELECT 
          SUM(sold_price - purchase_price) as exchange_impact
         FROM cars WHERE status = 'EXCHANGED'`
      );
      const exImpact = exchangeTotals?.exchange_impact || 0;
      setExchangeImpact(exImpact);

      // Net profit = sold profit + exchange impact
      const netProfit = soldProfit + exImpact;

      setTotalCost(cost);
      setTotalRevenue(revenue);
      setTotalProfit(netProfit);

      // Calculate analytics
      const profitCars = cars.filter(c => (c.sold_price - c.purchase_price) >= 0);
      const lossCars = cars.filter(c => (c.sold_price - c.purchase_price) < 0);

      // Average time to sell
      let totalDays = 0;
      cars.forEach(c => {
        totalDays += getDaysInStock(c.created_at, c.sold_at);
      });

      // Best and worst deals
      let bestDeal = null;
      let worstDeal = null;
      cars.forEach(c => {
        const p = (c.sold_price || 0) - (c.purchase_price || 0);
        if (!bestDeal || p > ((bestDeal.sold_price || 0) - (bestDeal.purchase_price || 0))) {
          bestDeal = c;
        }
        if (!worstDeal || p < ((worstDeal.sold_price || 0) - (worstDeal.purchase_price || 0))) {
          worstDeal = c;
        }
      });

      // Monthly breakdown
      const monthMap = {};
      cars.forEach(c => {
        if (c.sold_at) {
          const d = new Date(c.sold_at);
          const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
          const label = d.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
          if (!monthMap[key]) {
            monthMap[key] = { key, label, revenue: 0, cost: 0, profit: 0, count: 0 };
          }
          monthMap[key].revenue += (c.sold_price || 0);
          monthMap[key].cost += (c.purchase_price || 0);
          monthMap[key].profit += ((c.sold_price || 0) - (c.purchase_price || 0));
          monthMap[key].count += 1;
        }
      });
      const monthlyData = Object.values(monthMap).sort((a, b) => b.key.localeCompare(a.key));

      setAnalytics({
        roi: cost > 0 ? ((netProfit / cost) * 100) : 0,
        avgProfit: cars.length > 0 ? Math.round(soldProfit / cars.length) : 0,
        avgTimeToSell: cars.length > 0 ? Math.round(totalDays / cars.length) : 0,
        profitCount: profitCars.length,
        lossCount: lossCars.length,
        bestDeal,
        worstDeal,
        monthlyData,
      });
    } catch (error) {
      logger.error('Error loading profit data:', error);
    }
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', loadProfitData);
    return unsubscribe;
  }, [navigation]);

  // ── Helper ──────────────────────────────────────────────────────────────
  const getMargin = (purchase, sold) => {
    if (!purchase || purchase === 0) return 0;
    return (((sold - purchase) / purchase) * 100);
  };

  // ── Tab Bar ─────────────────────────────────────────────────────────────
  const renderTabBar = () => (
    <View style={styles.tabBar}>
      {[
        { key: 'overview', icon: 'chart-box', label: 'Overview' },
        { key: 'cars', icon: 'car', label: 'Cars' },
        { key: 'monthly', icon: 'calendar-month', label: 'Monthly' },
        { key: 'exchanges', icon: 'swap-horizontal', label: 'Exchanges' },
      ].map(tab => (
        <TouchableOpacity
          key={tab.key}
          style={[styles.tab, activeTab === tab.key && styles.tabActive]}
          onPress={() => setActiveTab(tab.key)}
        >
          <MaterialCommunityIcons
            name={tab.icon}
            size={18}
            color={activeTab === tab.key ? theme.textPrimary : theme.textSecondary}
          />
          <Text style={[styles.tabText, activeTab === tab.key && styles.tabTextActive]}>
            {tab.label}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  // ── Overview Tab ────────────────────────────────────────────────────────
  const renderOverview = () => {
    const winRate = (analytics.profitCount + analytics.lossCount) > 0
      ? (analytics.profitCount / (analytics.profitCount + analytics.lossCount)) * 100
      : 0;

    return (
      <ScrollView style={styles.tabContent} showsVerticalScrollIndicator={false}>
        {/* Financial Summary */}
        <View style={styles.summaryRow}>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Total Cost</Text>
            <Text style={styles.summaryValue}>₹{formatNumber(totalCost)}</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Total Revenue</Text>
            <Text style={styles.summaryValue}>₹{formatNumber(totalRevenue)}</Text>
          </View>
        </View>

        {/* Net Profit + ROI Card */}
        <View style={[styles.profitCard, {
          backgroundColor: totalProfit >= 0 ? theme.successButton : theme.dangerButton
        }]}>
          <View style={styles.profitCardRow}>
            <View style={styles.profitCardMain}>
              <Text style={styles.profitCardLabel}>Net Profit</Text>
              <Text style={styles.profitCardValue}>
                {totalProfit >= 0 ? '+' : ''}₹{formatNumber(totalProfit)}
              </Text>
            </View>
            <View style={styles.roiBadge}>
              <Text style={styles.roiLabel}>ROI</Text>
              <Text style={styles.roiValue}>{analytics.roi.toFixed(1)}%</Text>
            </View>
          </View>
        </View>

        {/* Exchange Impact */}
        {exchangeImpact !== 0 && (
          <View style={styles.exchangeImpactCard}>
            <View style={styles.exchangeImpactRow}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <MaterialCommunityIcons name="swap-horizontal" size={20} color={theme.primaryAccent} />
                <Text style={styles.exchangeImpactLabel}>Exchange Impact</Text>
              </View>
              <Text style={[
                styles.exchangeImpactValue,
                { color: exchangeImpact >= 0 ? theme.profit : theme.loss }
              ]}>
                {exchangeImpact >= 0 ? '+' : ''}₹{formatNumber(exchangeImpact)}
              </Text>
            </View>
          </View>
        )}

        {/* Quick Stats Grid */}
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <View style={styles.statIconWrap}>
              <MaterialCommunityIcons name="cash" size={20} color={theme.primaryAccent} />
            </View>
            <Text style={styles.statCardValue}>₹{formatNumber(analytics.avgProfit)}</Text>
            <Text style={styles.statCardLabel}>Avg. Profit / Car</Text>
          </View>

          <View style={styles.statCard}>
            <View style={styles.statIconWrap}>
              <MaterialCommunityIcons name="clock-fast" size={20} color={theme.primaryAccent} />
            </View>
            <Text style={styles.statCardValue}>{analytics.avgTimeToSell} days</Text>
            <Text style={styles.statCardLabel}>Avg. Time to Sell</Text>
          </View>

          <View style={styles.statCard}>
            <View style={styles.statIconWrap}>
              <MaterialCommunityIcons name="car" size={20} color={theme.primaryAccent} />
            </View>
            <Text style={styles.statCardValue}>{soldCars.length}</Text>
            <Text style={styles.statCardLabel}>Cars Sold</Text>
          </View>

          <View style={styles.statCard}>
            <View style={styles.statIconWrap}>
              <MaterialCommunityIcons name="swap-horizontal" size={20} color={theme.sellButton} />
            </View>
            <Text style={styles.statCardValue}>{exchangedCars.length}</Text>
            <Text style={styles.statCardLabel}>Cars Exchanged</Text>
          </View>
        </View>

        {/* Win / Loss Ratio */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Win / Loss Ratio</Text>
          <View style={styles.winLossRow}>
            <View style={styles.winLossLabel}>
              <MaterialCommunityIcons name="trending-up" size={16} color={theme.profit} />
              <Text style={styles.winLossText}>{analytics.profitCount} Profit</Text>
            </View>
            <View style={styles.winLossLabel}>
              <MaterialCommunityIcons name="trending-down" size={16} color={theme.loss} />
              <Text style={styles.winLossText}>{analytics.lossCount} Loss</Text>
            </View>
          </View>
          <View style={styles.winLossBarBg}>
            <View style={[styles.winLossBarFill, { width: `${winRate}%` }]} />
          </View>
          <Text style={styles.winLossPercent}>{winRate.toFixed(0)}% win rate</Text>
        </View>

        {/* Best & Worst Deals */}
        {analytics.bestDeal && (
          <View style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>Best & Worst Deals</Text>

            <View style={[styles.dealCard, { borderLeftColor: theme.profit }]}>
              <View style={styles.dealIcon}>
                <MaterialCommunityIcons name="trophy" size={22} color={theme.profit} />
              </View>
              <View style={styles.dealInfo}>
                <Text style={styles.dealLabel}>Best Deal</Text>
                <Text style={styles.dealName}>
                  {analytics.bestDeal.model_name || analytics.bestDeal.plate_number || 'Unknown'}
                  {analytics.bestDeal.year ? ` (${analytics.bestDeal.year})` : ''}
                </Text>
                <Text style={[styles.dealProfit, { color: theme.profit }]}>
                  +₹{((analytics.bestDeal.sold_price || 0) - (analytics.bestDeal.purchase_price || 0)).toLocaleString()}
                  {' '}({getMargin(analytics.bestDeal.purchase_price, analytics.bestDeal.sold_price).toFixed(1)}%)
                </Text>
              </View>
            </View>

            {analytics.worstDeal && (
              <View style={[styles.dealCard, { borderLeftColor: theme.loss, marginTop: 10 }]}>
                <View style={styles.dealIcon}>
                  <MaterialCommunityIcons name="alert-circle" size={22} color={theme.loss} />
                </View>
                <View style={styles.dealInfo}>
                  <Text style={styles.dealLabel}>Worst Deal</Text>
                  <Text style={styles.dealName}>
                    {analytics.worstDeal.model_name || analytics.worstDeal.plate_number || 'Unknown'}
                    {analytics.worstDeal.year ? ` (${analytics.worstDeal.year})` : ''}
                  </Text>
                  <Text style={[styles.dealProfit, { color: theme.loss }]}>
                    {((analytics.worstDeal.sold_price || 0) - (analytics.worstDeal.purchase_price || 0)) >= 0 ? '+' : ''}
                    ₹{((analytics.worstDeal.sold_price || 0) - (analytics.worstDeal.purchase_price || 0)).toLocaleString()}
                    {' '}({getMargin(analytics.worstDeal.purchase_price, analytics.worstDeal.sold_price).toFixed(1)}%)
                  </Text>
                </View>
              </View>
            )}
          </View>
        )}

        <View style={{ height: 30 }} />
      </ScrollView>
    );
  };

  // ── Cars Tab (Per-Car Breakdown) ────────────────────────────────────────
  const renderCarItem = ({ item }) => {
    const profit = (item.sold_price || 0) - (item.purchase_price || 0);
    const isProfit = profit >= 0;
    const margin = getMargin(item.purchase_price, item.sold_price);
    const days = getDaysInStock(item.created_at, item.sold_at);

    return (
      <View style={styles.carCard}>
        <View style={styles.carCardHeader}>
          <View style={styles.carInfo}>
            <Text style={styles.carModel}>
              {item.model_name || item.plate_number || 'Unknown Car'}
            </Text>
            {item.year && (
              <Text style={styles.carYear}>{item.year}</Text>
            )}
          </View>
          <View style={[styles.marginBadge, { backgroundColor: isProfit ? theme.profit : theme.loss }]}>
            <Text style={styles.marginText}>{isProfit ? '+' : ''}{margin.toFixed(1)}%</Text>
          </View>
        </View>

        <View style={styles.carPriceSection}>
          <View style={styles.carPriceItem}>
            <Text style={styles.carPriceLabel}>Purchase</Text>
            <Text style={styles.carPurchasePrice}>₹{item.purchase_price?.toLocaleString() || '0'}</Text>
          </View>
          <MaterialCommunityIcons name="arrow-right" size={16} color={theme.textSecondary} />
          <View style={styles.carPriceItem}>
            <Text style={styles.carPriceLabel}>Sold</Text>
            <Text style={styles.carSoldPrice}>₹{item.sold_price?.toLocaleString() || '0'}</Text>
          </View>
        </View>

        <View style={styles.carCardFooter}>
          <View style={[styles.profitBadge, { backgroundColor: isProfit ? theme.profit : theme.loss }]}>
            <MaterialCommunityIcons name={isProfit ? 'trending-up' : 'trending-down'} size={13} color={theme.textPrimary} />
            <Text style={styles.profitBadgeText}>
              {isProfit ? '+' : ''}₹{profit.toLocaleString()}
            </Text>
          </View>
          <View style={styles.daysTag}>
            <MaterialCommunityIcons name="clock-outline" size={12} color={theme.textSecondary} />
            <Text style={styles.daysTagText}>{days}d in stock</Text>
          </View>
        </View>
      </View>
    );
  };

  const renderCarsTab = () => {
    if (soldCars.length === 0) {
      return (
        <View style={styles.emptyState}>
          <MaterialCommunityIcons name="chart-bar" size={70} color={theme.textSecondary} />
          <Text style={styles.emptyText}>No sold cars yet</Text>
          <Text style={styles.emptySubtext}>Sell cars to see profit breakdown</Text>
        </View>
      );
    }

    return (
      <FlatList
        data={soldCars}
        renderItem={renderCarItem}
        keyExtractor={item => item.id.toString()}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
    );
  };

  // ── Monthly Tab ─────────────────────────────────────────────────────────
  const renderMonthlyTab = () => {
    if (analytics.monthlyData.length === 0) {
      return (
        <View style={styles.emptyState}>
          <MaterialCommunityIcons name="calendar-blank" size={70} color={theme.textSecondary} />
          <Text style={styles.emptyText}>No monthly data</Text>
          <Text style={styles.emptySubtext}>Start selling cars to see monthly trends</Text>
        </View>
      );
    }

    // Find max revenue for bar scaling
    const maxRevenue = Math.max(...analytics.monthlyData.map(m => m.revenue), 1);

    return (
      <ScrollView style={styles.tabContent} showsVerticalScrollIndicator={false}>
        {analytics.monthlyData.map((month) => {
          const isMonthProfit = month.profit >= 0;
          const barWidth = Math.max((month.revenue / maxRevenue) * 100, 8);

          return (
            <View key={month.key} style={styles.monthCard}>
              <View style={styles.monthHeader}>
                <Text style={styles.monthLabel}>{month.label}</Text>
                <Text style={styles.monthCount}>{month.count} car{month.count !== 1 ? 's' : ''}</Text>
              </View>

              {/* Revenue Bar */}
              <View style={styles.monthBarBg}>
                <View style={[styles.monthBarFill, { width: `${barWidth}%` }]} />
                <Text style={styles.monthBarLabel}>₹{formatNumber(month.revenue)}</Text>
              </View>

              <View style={styles.monthFooter}>
                <View style={styles.monthFooterItem}>
                  <Text style={styles.monthFooterLabel}>Cost</Text>
                  <Text style={styles.monthFooterValue}>₹{formatNumber(month.cost)}</Text>
                </View>
                <View style={[styles.monthProfitBadge, {
                  backgroundColor: isMonthProfit ? theme.profit : theme.loss
                }]}>
                  <MaterialCommunityIcons
                    name={isMonthProfit ? 'trending-up' : 'trending-down'}
                    size={13}
                    color={theme.textPrimary}
                  />
                  <Text style={styles.monthProfitText}>
                    {isMonthProfit ? '+' : ''}₹{formatNumber(month.profit)}
                  </Text>
                </View>
              </View>
            </View>
          );
        })}
        <View style={{ height: 30 }} />
      </ScrollView>
    );
  };

  // ── Exchanges Tab ───────────────────────────────────────────────────────
  const renderExchangesTab = () => {
    if (exchangedCars.length === 0) {
      return (
        <View style={styles.emptyState}>
          <MaterialCommunityIcons name="swap-horizontal" size={70} color={theme.textSecondary} />
          <Text style={styles.emptyText}>No exchanges yet</Text>
          <Text style={styles.emptySubtext}>Exchange cars to see them here</Text>
        </View>
      );
    }

    // Calculate total exchange impact
    let totalExchangeGain = 0;
    exchangedCars.forEach(c => {
      if (c.sold_price != null) {
        totalExchangeGain += (c.sold_price - (c.purchase_price || 0));
      }
    });
    const hasValues = exchangedCars.some(c => c.sold_price != null);

    return (
      <ScrollView style={styles.tabContent} showsVerticalScrollIndicator={false}>
        <View style={styles.exchangeSummary}>
          <MaterialCommunityIcons name="information-outline" size={16} color={theme.textSecondary} />
          <Text style={styles.exchangeSummaryText}>
            Exchange value vs. purchase price shows your gain or loss on each swap. This is tracked separately from sales revenue.
          </Text>
        </View>

        {hasValues && (
          <View style={[styles.profitCard, {
            backgroundColor: totalExchangeGain >= 0 ? theme.profit : theme.loss,
            marginBottom: 16,
          }]}>
            <View style={styles.profitCardRow}>
              <View style={styles.profitCardMain}>
                <Text style={styles.profitCardLabel}>Total Exchange Impact</Text>
                <Text style={[styles.profitCardValue, { fontSize: 24 }]}>
                  {totalExchangeGain >= 0 ? '+' : ''}₹{totalExchangeGain.toLocaleString()}
                </Text>
              </View>
              <View style={styles.roiBadge}>
                <Text style={styles.roiLabel}>Count</Text>
                <Text style={styles.roiValue}>{exchangedCars.length}</Text>
              </View>
            </View>
          </View>
        )}

        {exchangedCars.map((item) => {
          const days = getDaysInStock(item.created_at, item.sold_at);
          const hasExchangeValue = item.sold_price != null;
          const exchangeDiff = hasExchangeValue ? (item.sold_price - (item.purchase_price || 0)) : 0;
          const isGain = exchangeDiff >= 0;

          return (
            <View key={item.id} style={styles.exchangeCard}>
              <View style={styles.exchangeCardHeader}>
                <View style={styles.exchangeCardIcon}>
                  <MaterialCommunityIcons name="swap-horizontal" size={18} color={theme.sellButton} />
                </View>
                <View style={styles.exchangeCardInfo}>
                  <Text style={styles.exchangeCarName}>
                    {item.model_name || item.plate_number || 'Unknown Car'}
                  </Text>
                  {item.year && <Text style={styles.exchangeCarYear}>{item.year}</Text>}
                </View>
                {hasExchangeValue && (
                  <View style={[styles.marginBadge, { backgroundColor: isGain ? theme.profit : theme.loss }]}>
                    <Text style={styles.marginText}>
                      {isGain ? '+' : ''}₹{exchangeDiff.toLocaleString()}
                    </Text>
                  </View>
                )}
              </View>

              {hasExchangeValue ? (
                <View style={styles.carPriceSection}>
                  <View style={styles.carPriceItem}>
                    <Text style={styles.carPriceLabel}>Paid</Text>
                    <Text style={styles.carPurchasePrice}>₹{item.purchase_price?.toLocaleString() || '0'}</Text>
                  </View>
                  <MaterialCommunityIcons name="arrow-right" size={16} color={theme.textSecondary} />
                  <View style={styles.carPriceItem}>
                    <Text style={styles.carPriceLabel}>Exchange Value</Text>
                    <Text style={styles.carSoldPrice}>₹{item.sold_price?.toLocaleString() || '0'}</Text>
                  </View>
                </View>
              ) : (
                <Text style={styles.exchangeCardPrice}>
                  Original: ₹{item.purchase_price?.toLocaleString() || '0'}
                </Text>
              )}

              <View style={styles.carCardFooter}>
                {hasExchangeValue && (
                  <View style={[styles.profitBadge, { backgroundColor: isGain ? theme.profit : theme.loss }]}>
                    <MaterialCommunityIcons name={isGain ? 'trending-up' : 'trending-down'} size={13} color={theme.textPrimary} />
                    <Text style={styles.profitBadgeText}>
                      {isGain ? 'Gain' : 'Loss'}: {isGain ? '+' : ''}₹{exchangeDiff.toLocaleString()}
                    </Text>
                  </View>
                )}
                <View style={styles.daysTag}>
                  <MaterialCommunityIcons name="clock-outline" size={12} color={theme.textSecondary} />
                  <Text style={styles.daysTagText}>{days}d held</Text>
                </View>
              </View>
            </View>
          );
        })}
        <View style={{ height: 30 }} />
      </ScrollView>
    );
  };

  // ── Render ──────────────────────────────────────────────────────────────
  return (
    <GradientBackground>
      <View style={styles.container}>
        {renderTabBar()}
        <View style={{ flex: 1 }} {...panResponder.panHandlers}>
          {activeTab === 'overview' && renderOverview()}
          {activeTab === 'cars' && renderCarsTab()}
          {activeTab === 'monthly' && renderMonthlyTab()}
          {activeTab === 'exchanges' && renderExchangesTab()}
        </View>
      </View>
    </GradientBackground>
  );
}

const createStyles = (theme) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.primaryBg,
  },

  // ── Tab Bar ─────────────────────────────────────────────────────────────
  tabBar: {
    flexDirection: 'row',
    backgroundColor: theme.cardBg,
    paddingHorizontal: 8,
    ...createShadow(theme, 'small'),
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 14,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabActive: {
    borderBottomColor: theme.primaryAccent,
  },
  tabText: {
    fontSize: 12,
    color: theme.textSecondary,
    fontWeight: '600',
  },
  tabTextActive: {
    color: theme.textPrimary,
  },

  // ── Overview Tab ────────────────────────────────────────────────────────
  tabContent: {
    flex: 1,
    padding: 16,
  },
  summaryRow: {
    flexDirection: 'row',
    backgroundColor: theme.cardBg,
    borderRadius: 16,
    padding: 18,
    marginBottom: 12,
    ...createShadow(theme, 'small'),
  },
  summaryCard: {
    flex: 1,
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: 12,
    color: theme.textSecondary,
    marginBottom: 6,
  },
  summaryValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.textPrimary,
  },
  summaryDivider: {
    width: 1,
    backgroundColor: theme.borderLight,
    marginHorizontal: 16,
  },
  exchangeImpactCard: {
    backgroundColor: theme.cardBg,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: theme.primaryAccent,
    borderStyle: 'dashed',
    ...createShadow(theme, 'small'),
  },
  exchangeImpactRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  exchangeImpactLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.textPrimary,
  },
  exchangeImpactValue: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  profitCard: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    ...createShadow(theme, 'medium'),
  },
  profitCardRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  profitCardMain: {
    flex: 1,
  },
  profitCardLabel: {
    fontSize: 13,
    color: '#FFFFFF',
    opacity: 0.85,
    marginBottom: 4,
  },
  profitCardValue: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  roiBadge: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: 'center',
  },
  roiLabel: {
    fontSize: 11,
    color: '#FFFFFF',
    opacity: 0.8,
    marginBottom: 2,
  },
  roiValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },

  // ── Stats Grid ──────────────────────────────────────────────────────────
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 16,
  },
  statCard: {
    width: '48%',
    flexGrow: 1,
    backgroundColor: theme.cardBg,
    padding: 16,
    borderRadius: 14,
    alignItems: 'center',
    ...createShadow(theme, 'small'),
  },
  statIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: theme.primaryBg,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  statCardValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.textPrimary,
    marginBottom: 4,
  },
  statCardLabel: {
    fontSize: 11,
    color: theme.textSecondary,
    textAlign: 'center',
  },

  // ── Win/Loss ────────────────────────────────────────────────────────────
  sectionCard: {
    backgroundColor: theme.cardBg,
    borderRadius: 16,
    padding: 18,
    marginBottom: 16,
    ...createShadow(theme, 'small'),
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.textPrimary,
    marginBottom: 14,
  },
  winLossRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  winLossLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  winLossText: {
    fontSize: 14,
    color: theme.textPrimary,
    fontWeight: '600',
  },
  winLossBarBg: {
    height: 8,
    backgroundColor: theme.loss,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  winLossBarFill: {
    height: '100%',
    backgroundColor: theme.profit,
    borderRadius: 4,
  },
  winLossPercent: {
    fontSize: 12,
    color: theme.textSecondary,
    textAlign: 'center',
  },

  // ── Best/Worst Deals ───────────────────────────────────────────────────
  dealCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.primaryBg,
    padding: 14,
    borderRadius: 12,
    borderLeftWidth: 4,
  },
  dealIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: theme.cardBg,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  dealInfo: {
    flex: 1,
  },
  dealLabel: {
    fontSize: 11,
    color: theme.textSecondary,
    marginBottom: 2,
  },
  dealName: {
    fontSize: 15,
    fontWeight: 'bold',
    color: theme.textPrimary,
    marginBottom: 3,
  },
  dealProfit: {
    fontSize: 14,
    fontWeight: '700',
  },

  // ── Cars Tab ────────────────────────────────────────────────────────────
  listContent: {
    padding: 16,
  },
  carCard: {
    backgroundColor: theme.cardBg,
    borderRadius: 14,
    padding: 16,
    marginBottom: 10,
    ...createShadow(theme, 'small'),
  },
  carCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  carInfo: {
    flex: 1,
  },
  carModel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.textPrimary,
    marginBottom: 3,
  },
  carYear: {
    fontSize: 13,
    color: theme.textSecondary,
  },
  marginBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    marginLeft: 10,
  },
  marginText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: 'bold',
  },
  carPriceSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
    paddingHorizontal: 4,
  },
  carPriceItem: {
    alignItems: 'center',
  },
  carPriceLabel: {
    fontSize: 11,
    color: theme.textSecondary,
    marginBottom: 3,
  },
  carPurchasePrice: {
    fontSize: 15,
    fontWeight: '600',
    color: theme.textSecondary,
  },
  carSoldPrice: {
    fontSize: 15,
    fontWeight: '600',
    color: theme.primaryAccent,
  },
  carCardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  profitBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  profitBadgeText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  daysTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  daysTagText: {
    fontSize: 12,
    color: theme.textSecondary,
  },

  // ── Monthly Tab ─────────────────────────────────────────────────────────
  monthCard: {
    backgroundColor: theme.cardBg,
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    ...createShadow(theme, 'small'),
  },
  monthHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  monthLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.textPrimary,
  },
  monthCount: {
    fontSize: 12,
    color: theme.textSecondary,
  },
  monthBarBg: {
    height: 28,
    backgroundColor: theme.primaryBg,
    borderRadius: 8,
    overflow: 'hidden',
    justifyContent: 'center',
    marginBottom: 12,
  },
  monthBarFill: {
    position: 'absolute',
    height: '100%',
    backgroundColor: theme.primaryAccent,
    borderRadius: 8,
    opacity: 0.3,
  },
  monthBarLabel: {
    fontSize: 13,
    fontWeight: 'bold',
    color: theme.textPrimary,
    paddingLeft: 10,
  },
  monthFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  monthFooterItem: {},
  monthFooterLabel: {
    fontSize: 11,
    color: theme.textSecondary,
  },
  monthFooterValue: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.textSecondary,
  },
  monthProfitBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  monthProfitText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: 'bold',
  },

  // ── Exchanges Tab ───────────────────────────────────────────────────────
  exchangeSummary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: theme.cardBg,
    padding: 14,
    borderRadius: 12,
    marginBottom: 16,
    ...createShadow(theme, 'small'),
  },
  exchangeSummaryText: {
    flex: 1,
    fontSize: 13,
    color: theme.textSecondary,
    lineHeight: 18,
  },
  exchangeCard: {
    backgroundColor: theme.cardBg,
    borderRadius: 14,
    padding: 16,
    marginBottom: 10,
    borderLeftWidth: 3,
    borderLeftColor: theme.sellButton,
    ...createShadow(theme, 'small'),
  },
  exchangeCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  exchangeCardIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: theme.primaryBg,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  exchangeCardInfo: {
    flex: 1,
  },
  exchangeCarName: {
    fontSize: 15,
    fontWeight: 'bold',
    color: theme.textPrimary,
  },
  exchangeCarYear: {
    fontSize: 12,
    color: theme.textSecondary,
    marginTop: 2,
  },
  exchangeCardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  exchangeCardPrice: {
    fontSize: 13,
    color: theme.textSecondary,
  },

  // ── Empty State ─────────────────────────────────────────────────────────
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 22,
    fontWeight: 'bold',
    color: theme.textPrimary,
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 16,
    color: theme.textSecondary,
    textAlign: 'center',
  },
});