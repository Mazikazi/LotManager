import React, { useState, useEffect } from 'react';
import { View, TouchableOpacity, Text, Alert, StyleSheet, Animated } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as LocalAuthentication from 'expo-local-authentication';
import { useTheme } from '../utils/ThemeContext';
import { spacing, radius, createShadow } from '../utils/spacing';
import logger from '../utils/logger';

export default function PinScreen({ navigation }) {
  const { theme } = useTheme();
  const styles = createStyles(theme);
  const [fadeAnim] = useState(new Animated.Value(0));
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();

    // Auto-trigger authentication on mount
    authenticateUser();
  }, []);

  const authenticateUser = async () => {
    if (isAuthenticating) return;
    setIsAuthenticating(true);

    try {
      // Check if device supports biometrics
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      const isEnrolled = await LocalAuthentication.isEnrolledAsync();

      if (!hasHardware || !isEnrolled) {
        // No biometrics available — block access (OWASP M8)
        Alert.alert(
          'Device Security Required',
          'Please set up fingerprint, face unlock, or a device PIN in your device settings to use this app.',
          [
            {
              text: 'Try Again',
              onPress: () => {
                setIsAuthenticating(false);
                authenticateUser();
              }
            }
          ],
          { cancelable: false }
        );
        setIsAuthenticating(false);
        return;
      }

      // Attempt biometric authentication
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Authenticate to access Car Inventory',
        fallbackLabel: 'Use Passcode',
        disableDeviceFallback: false,
      });

      if (result.success) {
        navigation.replace('MainTabs');
      } else {
        Alert.alert('Authentication Failed', 'Please try again');
        setIsAuthenticating(false);
      }
    } catch (error) {
      logger.error('Authentication error:', error);
      Alert.alert('Error', 'Authentication failed. Please try again.');
      setIsAuthenticating(false);
    }
  };

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
        <View style={styles.iconContainer}>
          <MaterialCommunityIcons name="lock" size={60} color={theme.primaryAccent} />
        </View>

        <Text style={styles.title}>Car Inventory</Text>
        <Text style={styles.subtitle}>Secure Access</Text>

        <TouchableOpacity
          style={styles.unlockButton}
          onPress={authenticateUser}
          disabled={isAuthenticating}
        >
          <MaterialCommunityIcons
            name={isAuthenticating ? 'loading' : 'lock-open'}
            size={24}
            color="#FFFFFF"
          />
          <Text style={styles.unlockButtonText}>
            {isAuthenticating ? 'Authenticating...' : 'Unlock with Biometrics'}
          </Text>
        </TouchableOpacity>

        <Text style={styles.hint}>
          Use fingerprint, face ID, or device PIN
        </Text>
      </Animated.View>
    </View>
  );
}

const createStyles = (theme) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.primaryBg,
      justifyContent: 'center',
      alignItems: 'center',
    },
    content: {
      width: '85%',
      maxWidth: 400,
      alignItems: 'center',
    },
    iconContainer: {
      width: 120,
      height: 120,
      borderRadius: 60,
      backgroundColor: theme.cardBg,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 40,
      ...createShadow(theme, 'large'),
    },
    title: {
      fontSize: 32,
      fontWeight: 'bold',
      color: theme.textPrimary,
      marginBottom: 10,
    },
    subtitle: {
      fontSize: 16,
      color: theme.textSecondary,
      marginBottom: 50,
    },
    unlockButton: {
      width: '100%',
      backgroundColor: theme.primaryAccent,
      padding: spacing.xl,
      borderRadius: radius.lg,
      alignItems: 'center',
      flexDirection: 'row',
      justifyContent: 'center',
      gap: spacing.md,
      ...createShadow(theme, 'medium'),
    },
    unlockButtonText: {
      color: '#FFFFFF',
      fontSize: 18,
      fontWeight: 'bold',
    },
    hint: {
      marginTop: spacing.xxl,
      color: theme.textSecondary,
      fontSize: 14,
      textAlign: 'center',
    },
  });