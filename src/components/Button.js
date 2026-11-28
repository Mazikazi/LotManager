import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../utils/ThemeContext';

/**
 * Reusable button component with variants.
 * Variants: primary, secondary, success, danger, outline, ghost
 * Sizes: small, medium, large
 */
export default function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'medium',
  icon,
  iconPosition = 'left',
  loading = false,
  disabled = false,
  fullWidth = false,
  style,
  textStyle,
  ...props
}) {
  const { theme } = useTheme();

  const getBackgroundColor = () => {
    if (disabled) return theme.border;
    switch (variant) {
      case 'primary':
        return theme.primaryAccent;
      case 'secondary':
        return theme.secondaryBg;
      case 'success':
        return theme.successButton;
      case 'danger':
        return theme.dangerButton;
      case 'outline':
      case 'ghost':
        return 'transparent';
      default:
        return theme.primaryAccent;
    }
  };

  const getTextColor = () => {
    if (disabled) return theme.textSecondary;
    switch (variant) {
      case 'primary':
      case 'success':
      case 'danger':
        return '#FFFFFF';
      case 'secondary':
        return theme.textPrimary;
      case 'outline':
        return theme.primaryAccent;
      case 'ghost':
        return theme.textPrimary;
      default:
        return '#FFFFFF';
    }
  };

  const getPadding = () => {
    switch (size) {
      case 'small':
        return { paddingVertical: 10, paddingHorizontal: 16 };
      case 'large':
        return { paddingVertical: 18, paddingHorizontal: 28 };
      default:
        return { paddingVertical: 14, paddingHorizontal: 20 };
    }
  };

  const getFontSize = () => {
    switch (size) {
      case 'small':
        return 14;
      case 'large':
        return 18;
      default:
        return 16;
    }
  };

  const getIconSize = () => {
    switch (size) {
      case 'small':
        return 16;
      case 'large':
        return 22;
      default:
        return 18;
    }
  };

  const styles = StyleSheet.create({
    button: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      borderRadius: 12,
      borderWidth: variant === 'outline' ? 1.5 : 0,
      borderColor: variant === 'outline' ? theme.primaryAccent : 'transparent',
      ...getPadding(),
      ...(fullWidth ? { width: '100%' } : {}),
    },
    text: {
      fontWeight: '600',
      fontSize: getFontSize(),
      color: getTextColor(),
    },
  });

  return (
    <TouchableOpacity
      style={[styles.button, { backgroundColor: getBackgroundColor() }, style]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.7}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
      {...props}
    >
      {loading ? (
        <ActivityIndicator size="small" color={getTextColor()} />
      ) : (
        <>
          {icon && iconPosition === 'left' && (
            <MaterialCommunityIcons
              name={icon}
              size={getIconSize()}
              color={getTextColor()}
            />
          )}
          {title && <Text style={[styles.text, textStyle]}>{title}</Text>}
          {icon && iconPosition === 'right' && (
            <MaterialCommunityIcons
              name={icon}
              size={getIconSize()}
              color={getTextColor()}
            />
          )}
        </>
      )}
    </TouchableOpacity>
  );
}