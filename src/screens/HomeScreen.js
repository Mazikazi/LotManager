import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { db } from '../db/database';
import { useTheme } from '../utils/ThemeContext';
import { formatNumber } from '../utils/helpers';
import { createShadow, spacing, radius } from '../utils/spacing';
import logger from '../utils/logger';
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
      });
    } catch (error) {
      logger.error('Error loading stats:', error);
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

            {/* Summary Cards */}
            <View style={styles.summaryRow}>
              <TouchableOpacity
                style={styles.summaryCard}
                onPress={() => navigation.navigate('CarsTab')}
                activeOpacity={0.8}
              >
                <View style={styles.summaryIcon}>
                  <MaterialCommunityIcons name="car" size={24} color="#FFFFFF" />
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
                  <MaterialCommunityIcons name="cash" size={24} color="#FFFFFF" />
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
                {stats.totalProfit >= 0 ? 'Total Profit' : 'Total Loss'}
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
                <Text style={[styles.quickStatValue, { color: theme.primaryAccent }]}>{stats.totalInStock}</Text>
              </View>
              <View style={styles.quickStatDivider} />
              <View style={styles.quickStatRow}>
                <Text style={styles.quickStatLabel}>Sold</Text>
                <Text style={[styles.quickStatValue, { color: theme.successButton }]}>{stats.totalSold}</Text>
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
      color: '#FFFFFF',
      fontSize: 13,
      marginBottom: spacing.sm,
      fontWeight: '600',
      opacity: 0.9,
    },
    summaryValue: {
      color: '#FFFFFF',
      fontSize: 24,
      fontWeight: 'bold',
    },
    summarySubvalue: {
      color: '#FFFFFF',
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