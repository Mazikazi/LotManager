import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../utils/ThemeContext';

/**
 * Badge component for status indicators and labels.
 * Variants: default, success, warning, danger, info
 * Sizes: small, medium, large
 */
export default function Badge({
  label,
  icon,
  variant = 'default',
  size = 'medium',
  style,
}) {
  const { theme } = useTheme();

  const getColors = () => {
    switch (variant) {
      case 'success':
        return {
          bg: theme.profitLight,
          text: theme.profit,
        };
      case 'warning':
        return {
          bg: theme.sellButtonLight,
          text: theme.sellButton,
        };
      case 'danger':
        return {
          bg: theme.lossLight,
          text: theme.loss,
        };
      case 'info':
        return {
          bg: theme.primaryAccentLight,
          text: theme.primaryAccent,
        };
      case 'primary':
        return {
          bg: theme.primaryAccent,
          text: '#FFFFFF',
        };
      default:
        return {
          bg: theme.secondaryBg,
          text: theme.textSecondary,
        };
    }
  };

  const getPadding = () => {
    switch (size) {
      case 'small':
        return { paddingVertical: 4, paddingHorizontal: 8 };
      case 'large':
        return { paddingVertical: 10, paddingHorizontal: 18 };
      default:
        return { paddingVertical: 6, paddingHorizontal: 12 };
    }
  };

  const getFontSize = () => {
    switch (size) {
      case 'small':
        return 11;
      case 'large':
        return 15;
      default:
        return 13;
    }
  };

  const getIconSize = () => {
    switch (size) {
      case 'small':
        return 12;
      case 'large':
        return 18;
      default:
        return 14;
    }
  };

  const colors = getColors();

  const styles = StyleSheet.create({
    badge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      borderRadius: 20,
      backgroundColor: colors.bg,
      alignSelf: 'flex-start',
      ...getPadding(),
    },
    text: {
      fontSize: getFontSize(),
      fontWeight: '600',
      color: colors.text,
    },
  });

  return (
    <View style={[styles.badge, style]}>
      {icon && (
        <MaterialCommunityIcons
          name={icon}
          size={getIconSize()}
          color={colors.text}
        />
      )}
      {label && <Text style={styles.text}>{label}</Text>}
    </View>
  );
}

/**
 * Status badge specifically for car status
 */
export function StatusBadge({ status, style }) {
  const { theme } = useTheme();

  const getStatusConfig = () => {
    switch (status) {
      case 'IN':
        return {
          label: 'In Stock',
          icon: 'map-marker',
          variant: 'info',
        };
      case 'SOLD':
        return {
          label: 'Sold',
          icon: 'check-circle',
          variant: 'success',
        };
      case 'EXCHANGED':
        return {
          label: 'Exchanged',
          icon: 'swap-horizontal',
          variant: 'warning',
        };
      default:
        return {
          label: status,
          icon: 'help-circle',
          variant: 'default',
        };
    }
  };

  const config = getStatusConfig();

  return (
    <Badge
      label={config.label}
      icon={config.icon}
      variant={config.variant}
      style={style}
    />
  );
}