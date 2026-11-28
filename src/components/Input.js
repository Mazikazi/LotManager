import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../utils/ThemeContext';

/**
 * Reusable input component with label, error, and icon support.
 */
export default function Input({
  label,
  value,
  onChangeText,
  placeholder,
  error,
  helperText,
  icon,
  iconPosition = 'left',
  secureTextEntry,
  keyboardType = 'default',
  autoCapitalize = 'sentences',
  multiline = false,
  numberOfLines = 1,
  editable = true,
  maxLength,
  required = false,
  style,
  inputStyle,
  ...props
}) {
  const { theme } = useTheme();
  const [isFocused, setIsFocused] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const styles = StyleSheet.create({
    container: {
      marginBottom: 16,
    },
    labelContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 8,
    },
    label: {
      fontSize: 14,
      fontWeight: '600',
      color: theme.textSecondary,
    },
    required: {
      color: theme.loss,
      marginLeft: 2,
    },
    inputContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.inputBg,
      borderRadius: 12,
      borderWidth: 1.5,
      borderColor: error
        ? theme.dangerButton
        : isFocused
          ? theme.primaryAccent
          : theme.inputBorder,
    },
    input: {
      flex: 1,
      paddingVertical: 14,
      paddingHorizontal: 16,
      fontSize: 16,
      color: theme.textPrimary,
      minHeight: multiline ? 80 : undefined,
    },
    inputWithIcon: {
      paddingLeft: iconPosition === 'left' ? 8 : 16,
      paddingRight: iconPosition === 'right' ? 8 : 16,
    },
    icon: {
      paddingHorizontal: 12,
    },
    helperText: {
      fontSize: 12,
      color: theme.textSecondary,
      marginTop: 6,
    },
    errorText: {
      fontSize: 12,
      color: theme.loss,
      marginTop: 6,
    },
    charCount: {
      fontSize: 12,
      color: theme.textTertiary,
      textAlign: 'right',
      marginTop: 4,
    },
  });

  return (
    <View style={[styles.container, style]}>
      {label && (
        <View style={styles.labelContainer}>
          <Text style={styles.label}>{label}</Text>
          {required && <Text style={styles.required}>*</Text>}
        </View>
      )}

      <View style={styles.inputContainer}>
        {icon && iconPosition === 'left' && (
          <View style={styles.icon}>
            <MaterialCommunityIcons
              name={icon}
              size={20}
              color={theme.textSecondary}
            />
          </View>
        )}

        <TextInput
          style={[
            styles.input,
            icon && styles.inputWithIcon,
            secureTextEntry && { paddingRight: 48 },
            inputStyle,
          ]}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={theme.inputPlaceholder}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          secureTextEntry={secureTextEntry && !showPassword}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          multiline={multiline}
          numberOfLines={numberOfLines}
          editable={editable}
          maxLength={maxLength}
          accessibilityLabel={label}
          {...props}
        />

        {secureTextEntry && (
          <TouchableOpacity
            style={styles.icon}
            onPress={() => setShowPassword(!showPassword)}
            accessibilityRole="button"
            accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
          >
            <MaterialCommunityIcons
              name={showPassword ? 'eye-off' : 'eye'}
              size={20}
              color={theme.textSecondary}
            />
          </TouchableOpacity>
        )}

        {icon && iconPosition === 'right' && !secureTextEntry && (
          <View style={styles.icon}>
            <MaterialCommunityIcons
              name={icon}
              size={20}
              color={theme.textSecondary}
            />
          </View>
        )}
      </View>

      {error && <Text style={styles.errorText}>{error}</Text>}
      {helperText && !error && <Text style={styles.helperText}>{helperText}</Text>}
      {maxLength && (
        <Text style={styles.charCount}>
          {value?.length || 0}/{maxLength}
        </Text>
      )}
    </View>
  );
}