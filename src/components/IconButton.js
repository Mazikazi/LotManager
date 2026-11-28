import React from 'react';
import { TouchableOpacity, View, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../utils/ThemeContext';

/**
 * Icon button component with optional badge.
 * Sizes: small, medium, large
 */
export default function IconButton({
  icon,
  onPress,
  size = 'medium',
  color,
  backgroundColor,
  badge,
  badgeColor,
  disabled = false,
  style,
  ...props
}) {
  const { theme } = useTheme();

  const getSize = () => {
    switch (size) {
      case 'small':
        return { container: 36, icon: 18 };
      case 'large':
        return { container: 56, icon: 28 };
      default:
        return { container: 44, icon: 22 };
    }
  };

  const getBorderRadius = () => {
    switch (size) {
      case 'small':
        return 10;
      case 'large':
        return 16;
      default:
        return 12;
    }
  };

  const sizes = getSize();

  const styles = StyleSheet.create({
    container: {
      width: sizes.container,
      height: sizes.container,
      borderRadius: getBorderRadius(),
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: backgroundColor || 'transparent',
      opacity: disabled ? 0.5 : 1,
    },
    badge: {
      position: 'absolute',
      top: -4,
      right: -4,
      minWidth: 18,
      height: 18,
      borderRadius: 9,
      backgroundColor: badgeColor || theme.dangerButton,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 4,
    },
    badgeText: {
      color: '#FFFFFF',
      fontSize: 11,
      fontWeight: 'bold',
    },
  });

  const iconColor = color || theme.textPrimary;

  return (
    <TouchableOpacity
      style={[styles.container, style]}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.7}
      accessibilityRole="button"
      {...props}
    >
      <MaterialCommunityIcons
        name={icon}
        size={sizes.icon}
        color={iconColor}
      />
      {badge !== undefined && badge !== null && (
        <View style={styles.badge}>
          {typeof badge === 'number' && badge > 99 ? (
            <MaterialCommunityIcons name="plus" size={10} color="#FFFFFF" />
          ) : null}
        </View>
      )}
    </TouchableOpacity>
  );
}

/**
 * Floating action button variant
 */
export function FAB({
  icon,
  onPress,
  color = '#FFFFFF',
  backgroundColor,
  size = 'large',
  style,
  ...props
}) {
  const { theme } = useTheme();

  const fabStyle = {
    backgroundColor: backgroundColor || theme.primaryAccent,
    shadowColor: theme.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 12,
    elevation: 8,
  };

  return (
    <IconButton
      icon={icon}
      onPress={onPress}
      size={size}
      color={color}
      style={[fabStyle, style]}
      {...props}
    />
  );
}