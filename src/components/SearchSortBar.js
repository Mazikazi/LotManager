import React from 'react';
import { View, TextInput, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../utils/ThemeContext';

/**
 * Search box with a sort button next to it.
 * The sort button shows the current sort and moves to the next one when tapped.
 */
export default function SearchSortBar({ query, onChangeQuery, sortLabel, onCycleSort, placeholder = 'Search plate or model' }) {
  const { theme } = useTheme();

  const styles = StyleSheet.create({
    row: {
      flexDirection: 'row',
      gap: 8,
      marginHorizontal: 16,
      marginBottom: 12,
    },
    searchBox: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      minHeight: 48,
      backgroundColor: theme.inputBg,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.border,
      paddingLeft: 12,
    },
    input: {
      flex: 1,
      fontSize: 16,
      color: theme.textPrimary,
      paddingVertical: 10,
      paddingHorizontal: 8,
    },
    clear: {
      width: 44,
      height: 44,
      justifyContent: 'center',
      alignItems: 'center',
    },
    sort: {
      minHeight: 48,
      maxWidth: 150,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: 12,
      backgroundColor: theme.secondaryBg,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.border,
    },
    sortText: {
      flexShrink: 1,
      fontSize: 13,
      fontWeight: '600',
      color: theme.textPrimary,
    },
  });

  return (
    <View style={styles.row}>
      <View style={styles.searchBox}>
        <MaterialCommunityIcons name="magnify" size={22} color={theme.textSecondary} />
        <TextInput
          style={styles.input}
          value={query}
          onChangeText={onChangeQuery}
          placeholder={placeholder}
          placeholderTextColor={theme.inputPlaceholder}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="search"
          accessibilityLabel="Search cars"
        />
        {query ? (
          <TouchableOpacity
            style={styles.clear}
            onPress={() => onChangeQuery('')}
            accessibilityRole="button"
            accessibilityLabel="Clear search"
          >
            <MaterialCommunityIcons name="close-circle" size={20} color={theme.textSecondary} />
          </TouchableOpacity>
        ) : null}
      </View>

      <TouchableOpacity
        style={styles.sort}
        onPress={onCycleSort}
        accessibilityRole="button"
        accessibilityLabel={`Sorted by ${sortLabel}. Tap to change.`}
      >
        <MaterialCommunityIcons name="sort" size={20} color={theme.textPrimary} />
        <Text style={styles.sortText} numberOfLines={1}>{sortLabel}</Text>
      </TouchableOpacity>
    </View>
  );
}
