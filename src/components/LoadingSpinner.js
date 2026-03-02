import React from 'react';
import { View, ActivityIndicator, Text, StyleSheet } from 'react-native';
import { useTheme } from '../utils/ThemeContext';

/**
 * Loading spinner component with optional message.
 */
export default function LoadingSpinner({
  size = 'large',
  message,
  fullScreen = false,
  style,
}) {
  const { theme } = useTheme();

  const styles = StyleSheet.create({
    container: {
      alignItems: 'center',
      justifyContent: 'center',
      padding: 20,
    },
    fullScreen: {
      flex: 1,
      backgroundColor: theme.primaryBg,
    },
    message: {
      marginTop: 12,
      fontSize: 16,
      color: theme.textSecondary,
      textAlign: 'center',
    },
  });

  return (
    <View style={[styles.container, fullScreen && styles.fullScreen, style]}>
      <ActivityIndicator size={size} color={theme.primaryAccent} />
      {message && <Text style={styles.message}>{message}</Text>}
    </View>
  );
}