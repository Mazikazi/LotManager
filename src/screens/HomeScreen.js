import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { db } from '../db/database';
import { useTheme } from '../utils/ThemeContext';
import { formatNumber } from '../utils/helpers';
import { createShadow, spacing, radius } from '../utils/spacing';
import GradientBackground from '../components/GradientBackground';

export default function HomeScreen({ navigation }) {
  const { theme } = useTheme();
  const styles = createStyles(theme);
  const [refreshing, setRefreshing] = useState(false);

  const [stats, setStats] = useState({
    totalCars: 0,
    totalInStock: 0,
    totalSold: 0,
    totalRevenue: 0,
    totalProfit: 0,
    totalInvestment: 0,
    exchangeImpact: 0,
    slowStock: 0,
  });

  const loadStats = useCallback(() => {
    try {
      const totalCars = db.getFirstSync(`SELECT COUNT(*) as count FROM cars`);
      const inStock = db.getFirstSync(`SELECT COUNT(*) as count FROM cars WHERE status = 'IN'`);
      const sold = db.getFirstSync(`SELECT COUNT(*) as count FROM cars WHERE status = 'SOLD'`);

      const revenue = db.getFirstSync(
        `SELECT SUM(sold_price) as total FROM cars WHERE status = 'SOLD'`
      );
      const profit = db.getFirstSync(
        `SELECT SUM(sold_price - purchase_price) as total FROM cars WHERE status = 'SOLD'`
      );
      const investment = db.getFirstSync(
        `SELECT SUM(purchase_price) as total FROM cars WHERE status = 'IN'`
      );
      const exchangeImpact = db.getFirstSync(
        `SELECT SUM(sold_price - purchase_price) as total FROM cars WHERE status = 'EXCHANGED'`
      );

      // Cars that have been in stock for more than 60 days
      const slow = db.getFirstSync(
        `SELECT COUNT(*) as count FROM cars WHERE status = 'IN' AND created_at <= datetime('now', '-60 days')`
      );

      const soldProfit = profit?.total || 0;
      const exImpact = exchangeImpact?.total || 0;

      setStats({
        totalCars: totalCars?.count || 0,
        totalInStock: inStock?.count || 0,
        totalSold: sold?.count || 0,
        totalRevenue: revenue?.total || 0,
        totalProfit: soldProfit + exImpact,
        totalInvestment: investment?.total || 0,
        exchangeImpact: exImpact,
        slowStock: slow?.count || 0,
      });
    } catch (error) {
    }
  }, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadStats();
    setRefreshing(false);
  }, [loadStats]);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', loadStats);
    return unsubscribe;
  }, [navigation, loadStats]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.primaryBg }} edges={['top']}>
      <GradientBackground>
        <ScrollView
          style={styles.container}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={theme.primaryAccent}
              colors={[theme.primaryAccent]}
            />
          }
        >
          <View style={styles.content}>
            {/* Header */}
            <Text style={styles.header}>Dashboard</Text>

            {/* Slow stock: the cars that need attention first */}
            {stats.slowStock > 0 && (
              <TouchableOpacity
                style={styles.slowStockCard}
                onPress={() => navigation.navigate('CarsTab', { sort: 'longest' })}
                activeOpacity={0.8}
                accessibilityRole="button"
                accessibilityLabel={`${stats.slowStock} ${stats.slowStock === 1 ? 'car has' : 'cars have'} been in stock for over 60 days. Opens the car list, longest in stock first.`}
              >
                <MaterialCommunityIcons name="clock-alert-outline" size={28} color={theme.loss} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.slowStockTitle}>
                    {stats.slowStock} {stats.slowStock === 1 ? 'car' : 'cars'} unsold for over 60 days
                  </Text>
                  <Text style={styles.slowStockHint}>Tap to see the slowest first</Text>
                </View>
                <MaterialCommunityIcons name="chevron-right" size={24} color={theme.textSecondary} />
              </TouchableOpacity>
            )}

            {/* Summary Cards */}
            <View style={styles.summaryRow}>
              <TouchableOpacity
                style={styles.summaryCard}
                onPress={() => navigation.navigate('CarsTab')}
                activeOpacity={0.8}
              >
                <View style={styles.summaryIcon}>
                  <MaterialCommunityIcons name="car" size={24} color={theme.onAccent} />
                </View>
                <Text style={styles.summaryLabel}>In Stock</Text>
                <Text style={styles.summaryValue}>{stats.totalInStock}</Text>
                <Text style={styles.summarySubvalue}>
                  ₹{formatNumber(stats.totalInvestment)}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.summaryCard}
                onPress={() => navigation.navigate('SoldTab')}
                activeOpacity={0.8}
              >
                <View style={styles.summaryIcon}>
                  <MaterialCommunityIcons name="cash" size={24} color={theme.onAccent} />
                </View>
                <Text style={styles.summaryLabel}>Revenue</Text>
                <Text style={styles.summaryValue}>
                  ₹{formatNumber(stats.totalRevenue)}
                </Text>
                <Text style={styles.summarySubvalue}>{stats.totalSold} Cars Sold</Text>
              </TouchableOpacity>
            </View>

            {/* Profit Card */}
            <TouchableOpacity
              style={[styles.profitCard, {
                backgroundColor: stats.totalProfit >= 0 ? theme.successButton : theme.dangerButton
              }]}
              onPress={() => navigation.navigate('ProfitBreakdown')}
              activeOpacity={0.8}
            >
              <View style={styles.profitIcon}>
                <MaterialCommunityIcons
                  name={stats.totalProfit >= 0 ? 'trending-up' : 'trending-down'}
                  size={28}
                  color="#FFFFFF"
                />
              </View>
              <Text style={styles.profitLabel}>
                {stats.totalProfit >= 0 ? 'Net Profit' : 'Net Loss'}
              </Text>
              <Text style={styles.profitValue}>
                {stats.totalProfit >= 0 ? '+' : ''}₹{formatNumber(stats.totalProfit)}
              </Text>
            </TouchableOpacity>

            {/* Quick Stats */}
            <View style={styles.quickStatsCard}>
              <View style={styles.quickStatRow}>
                <Text style={styles.quickStatLabel}>Total Cars</Text>
                <Text style={styles.quickStatValue}>{stats.totalCars}</Text>
              </View>
              <View style={styles.quickStatDivider} />
              <View style={styles.quickStatRow}>
                <Text style={styles.quickStatLabel}>In Stock</Text>
                <Text style={[styles.quickStatValue, { color: theme.accentText }]}>{stats.totalInStock}</Text>
              </View>
              <View style={styles.quickStatDivider} />
              <View style={styles.quickStatRow}>
                <Text style={styles.quickStatLabel}>Sold</Text>
                <Text style={[styles.quickStatValue, { color: theme.profit }]}>{stats.totalSold}</Text>
              </View>
            </View>
          </View>
        </ScrollView>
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
      padding: spacing.lg,
      paddingTop: spacing.xxl,
    },
    header: {
      fontSize: 28,
      fontWeight: 'bold',
      color: theme.textPrimary,
      marginBottom: spacing.xxl,
    },
    summaryRow: {
      flexDirection: 'row',
      gap: 15,
      marginBottom: 15,
    },
    summaryCard: {
      flex: 1,
      backgroundColor: theme.primaryAccent,
      padding: spacing.xl,
      borderRadius: radius.xl,
      alignItems: 'center',
      ...createShadow(theme, 'medium'),
    },
    summaryIcon: {
      width: 50,
      height: 50,
      borderRadius: 25,
      backgroundColor: 'rgba(255,255,255,0.2)',
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: spacing.md,
    },
    summaryLabel: {
      color: theme.onAccent,
      fontSize: 13,
      marginBottom: spacing.sm,
      fontWeight: '600',
      opacity: 0.9,
    },
    summaryValue: {
      color: theme.onAccent,
      fontSize: 24,
      fontWeight: 'bold',
    },
    summarySubvalue: {
      color: theme.onAccent,
      fontSize: 14,
      marginTop: spacing.xs,
      opacity: 0.8,
    },
    profitCard: {
      padding: spacing.xxl,
      borderRadius: radius.xl,
      alignItems: 'center',
      marginBottom: spacing.xxl,
      ...createShadow(theme, 'medium'),
    },
    profitIcon: {
      width: 50,
      height: 50,
      borderRadius: 25,
      backgroundColor: 'rgba(255,255,255,0.2)',
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: spacing.sm,
    },
    profitLabel: {
      color: '#FFFFFF',
      fontSize: 14,
      fontWeight: '600',
      marginBottom: 6,
      opacity: 0.9,
    },
    profitValue: {
      color: '#FFFFFF',
      fontSize: 32,
      fontWeight: 'bold',
    },
    slowStockCard: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      backgroundColor: theme.cardBg,
      borderRadius: radius.lg,
      borderLeftWidth: 4,
      borderLeftColor: theme.lossFill,
      padding: spacing.lg,
      marginBottom: spacing.lg,
      minHeight: 64,
      ...createShadow(theme, 'medium'),
    },
    slowStockTitle: {
      fontSize: 16,
      fontWeight: 'bold',
      color: theme.textPrimary,
    },
    slowStockHint: {
      fontSize: 13,
      color: theme.textSecondary,
      marginTop: 2,
    },
    quickStatsCard: {
      backgroundColor: theme.cardBg,
      borderRadius: radius.lg,
      padding: spacing.lg,
      ...createShadow(theme, 'medium'),
    },
    quickStatRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingVertical: spacing.md,
    },
    quickStatDivider: {
      height: StyleSheet.hairlineWidth,
      backgroundColor: theme.borderLight,
    },
    quickStatLabel: {
      fontSize: 15,
      color: theme.textSecondary,
    },
    quickStatValue: {
      fontSize: 18,
      fontWeight: 'bold',
      color: theme.textPrimary,
    },
  });