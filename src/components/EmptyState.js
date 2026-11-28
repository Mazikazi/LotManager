import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../utils/ThemeContext';

/**
 * Reusable empty state component shown when a list has no data.
 * @param {string} icon - MaterialCommunityIcons name (e.g. 'car', 'chart-bar')
 * @param {string} title
 * @param {string} subtitle
 * @param {string} [buttonText] - Optional action button text
 * @param {string} [buttonIcon] - Icon on the action button (default "plus")
 * @param {Function} [onButtonPress] - Optional action button handler
 */
export default function EmptyState({ icon, title, subtitle, buttonText, buttonIcon = 'plus', onButtonPress }) {
  const { theme } = useTheme();

  const styles = StyleSheet.create({
    emptyState: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      padding: 40,
    },
    iconContainer: {
      width: 120,
      height: 120,
      borderRadius: 60,
      backgroundColor: theme.secondaryBg,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 24,
    },
    emptyText: {
      fontSize: 22,
      fontWeight: 'bold',
      color: theme.textPrimary,
      marginBottom: 8,
      textAlign: 'center',
    },
    emptySubtext: {
      fontSize: 16,
      color: theme.textSecondary,
      textAlign: 'center',
      marginBottom: 24,
      lineHeight: 24,
    },
    addButton: {
      backgroundColor: theme.primaryAccent,
      paddingVertical: 14,
      paddingHorizontal: 28,
      borderRadius: 12,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    addButtonText: {
      color: theme.onAccent,
      fontSize: 16,
      fontWeight: '600',
    },
  });

  return (
    <View style={styles.emptyState}>
      <View style={styles.iconContainer}>
        <MaterialCommunityIcons name={icon} size={56} color={theme.textSecondary} />
      </View>
      <Text style={styles.emptyText}>{title}</Text>
      <Text style={styles.emptySubtext}>{subtitle}</Text>
      {buttonText && onButtonPress && (
        <TouchableOpacity style={styles.addButton} onPress={onButtonPress}>
          <MaterialCommunityIcons name={buttonIcon} size={20} color={theme.onAccent} />
          <Text style={styles.addButtonText}>{buttonText}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}