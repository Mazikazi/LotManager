import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../utils/ThemeContext';

/**
 * Reusable card component with optional press behavior.
 */
export default function Card({
  children,
  title,
  subtitle,
  icon,
  iconColor,
  rightElement,
  onPress,
  variant = 'default', // default, elevated, outlined
  padding = 16,
  style,
  ...props
}) {
  const { theme } = useTheme();

  const getCardStyle = () => {
    const base = {
      backgroundColor: theme.cardBg,
      borderRadius: 16,
      padding,
    };

    switch (variant) {
      case 'elevated':
        return {
          ...base,
          shadowColor: theme.shadow,
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 1,
          shadowRadius: 8,
          elevation: 4,
        };
      case 'outlined':
        return {
          ...base,
          borderWidth: 1,
          borderColor: theme.border,
        };
      default:
        return {
          ...base,
          borderWidth: 1,
          borderColor: theme.border,
        };
    }
  };

  const styles = StyleSheet.create({
    card: getCardStyle(),
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: title || subtitle ? 12 : 0,
    },
    iconContainer: {
      width: 40,
      height: 40,
      borderRadius: 12,
      backgroundColor: theme.primaryBg,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 12,
    },
    headerContent: {
      flex: 1,
    },
    title: {
      fontSize: 18,
      fontWeight: '600',
      color: theme.textPrimary,
    },
    subtitle: {
      fontSize: 14,
      color: theme.textSecondary,
      marginTop: 2,
    },
  });

  const content = (
    <>
      {(title || subtitle || icon || rightElement) && (
        <View style={styles.header}>
          {icon && (
            <View style={styles.iconContainer}>
              <MaterialCommunityIcons
                name={icon}
                size={22}
                color={iconColor || theme.primaryAccent}
              />
            </View>
          )}
          <View style={styles.headerContent}>
            {title && <Text style={styles.title}>{title}</Text>}
            {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
          </View>
          {rightElement}
        </View>
      )}
      {children}
    </>
  );

  if (onPress) {
    return (
      <TouchableOpacity style={[styles.card, style]} onPress={onPress} activeOpacity={0.7} {...props}>
        {content}
      </TouchableOpacity>
    );
  }

  return (
    <View style={[styles.card, style]} {...props}>
      {content}
    </View>
  );
}