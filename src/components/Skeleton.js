import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet } from 'react-native';
import { useTheme } from '../utils/ThemeContext';

/**
 * Skeleton loading placeholder with shimmer animation.
 */
export default function Skeleton({
  width = '100%',
  height = 20,
  borderRadius = 8,
  style,
}) {
  const { theme } = useTheme();
  const animatedValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(animatedValue, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(animatedValue, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    );
    animation.start();

    return () => animation.stop();
  }, [animatedValue]);

  const opacity = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0.7],
  });

  const styles = StyleSheet.create({
    skeleton: {
      width,
      height,
      borderRadius,
      backgroundColor: theme.border,
    },
  });

  return (
    <Animated.View style={[styles.skeleton, { opacity }, style]} />
  );
}

/**
 * Skeleton for card layouts
 */
export function CardSkeleton({ style }) {
  const { theme } = useTheme();

  return (
    <View style={[{ backgroundColor: theme.cardBg, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: theme.border }, style]}>
      <Skeleton width="100%" height={180} borderRadius={12} style={{ marginBottom: 14 }} />
      <Skeleton width="60%" height={20} borderRadius={6} style={{ marginBottom: 8 }} />
      <Skeleton width="80%" height={14} borderRadius={6} style={{ marginBottom: 12 }} />
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Skeleton width={80} height={28} borderRadius={10} />
        <Skeleton width={80} height={28} borderRadius={10} />
      </View>
    </View>
  );
}

/**
 * Skeleton for list item layouts
 */
export function ListSkeleton({ count = 3, style }) {
  return (
    <View style={style}>
      {Array.from({ length: count }).map((_, index) => (
        <View key={index} style={{ marginBottom: 12 }}>
          <Skeleton width="100%" height={80} borderRadius={12} />
        </View>
      ))}
    </View>
  );
}

/**
 * Skeleton for stats cards
 */
export function StatSkeleton({ style }) {
  return (
    <View style={style}>
      <Skeleton width={40} height={40} borderRadius={20} style={{ marginBottom: 10 }} />
      <Skeleton width="70%" height={18} borderRadius={6} style={{ marginBottom: 4 }} />
      <Skeleton width="50%" height={12} borderRadius={6} />
    </View>
  );
}