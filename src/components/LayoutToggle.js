import React, { useState, useEffect } from 'react';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTheme } from '../utils/ThemeContext';

/**
 * Custom hook for layout mode with AsyncStorage persistence.
 */
export function useLayoutMode(storageKey, defaultMode = 'full') {
  const [layoutMode, setLayoutMode] = useState(defaultMode);

  useEffect(() => {
    AsyncStorage.getItem(storageKey)
      .then((saved) => {
        if (saved) setLayoutMode(saved);
      })
      .catch(() => { });
  }, [storageKey]);

  const changeLayout = async (mode) => {
    setLayoutMode(mode);
    try {
      await AsyncStorage.setItem(storageKey, mode);
    } catch (error) {
    }
  };

  return [layoutMode, changeLayout];
}

const LAYOUTS = [
  { key: 'full', icon: 'view-agenda', label: 'Full' },
  { key: 'compact', icon: 'view-sequential', label: 'Compact' },
  { key: 'grid', icon: 'view-grid', label: 'Grid' },
];

/**
 * Reusable layout toggle bar with Full / Compact / Grid buttons.
 */
export default function LayoutToggle({ layoutMode, onChangeLayout }) {
  const { theme } = useTheme();

  const styles = StyleSheet.create({
    layoutToggle: {
      flexDirection: 'row',
      marginHorizontal: 16,
      marginBottom: 12,
      gap: 8,
      backgroundColor: theme.secondaryBg,
      borderRadius: 12,
      padding: 4,
      borderWidth: 1,
      borderColor: theme.border,
    },
    layoutButton: {
      flex: 1,
      flexDirection: 'row',
      minHeight: 44,
      paddingVertical: 10,
      paddingHorizontal: 14,
      borderRadius: 10,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
    },
    layoutButtonActive: {
      backgroundColor: theme.primaryAccent,
    },
    layoutButtonText: {
      color: theme.textSecondary,
      fontSize: 13,
      fontWeight: '600',
    },
    layoutButtonTextActive: {
      color: theme.onAccent,
    },
  });

  return (
    <View style={styles.layoutToggle}>
      {LAYOUTS.map(({ key, icon, label }) => {
        const isActive = layoutMode === key;
        return (
          <TouchableOpacity
            key={key}
            style={[styles.layoutButton, isActive && styles.layoutButtonActive]}
            onPress={() => onChangeLayout(key)}
            accessibilityRole="button"
            accessibilityLabel={`${label} layout`}
            accessibilityState={{ selected: isActive }}
          >
            <MaterialCommunityIcons
              name={icon}
              size={16}
              color={isActive ? theme.onAccent : theme.textSecondary}
            />
            <Text style={[styles.layoutButtonText, isActive && styles.layoutButtonTextActive]}>
              {label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}