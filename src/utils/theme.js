/**
 * Theme configuration with light and dark mode support.
 * Each theme contains all color tokens used throughout the app.
 */

export const lightTheme = {
  // Mode
  mode: 'light',

  // Backgrounds
  primaryBg: '#FAF9F6',
  secondaryBg: '#FFFFFF',
  cardBg: '#FFFFFF',
  gradientBg: ['#FFFFFF', '#FAF9F6', '#F5F4EF'],

  // Tab Bar
  tabBarBg: '#FFFFFF',
  tabBarActive: '#D4AF37',
  tabBarInactive: '#71717A',

  // Accents
  primaryAccent: '#D4AF37',
  // Gold used as text or icon on a light background (the bright gold is only 2:1 there)
  accentText: '#8A6D10',
  // Text on top of a gold fill (white on gold is only 2:1)
  onAccent: '#1A1A1D',
  primaryAccentLight: '#F5EDCF',
  sellButton: '#C9A227',
  sellButtonLight: '#FEF3C7',
  dangerButton: '#DC2626',
  dangerButtonLight: '#FEE2E2',
  successButton: '#15803D',
  successButtonLight: '#DCFCE7',

  // Text
  textPrimary: '#1A1A1D',
  textSecondary: '#6B7280',
  textTertiary: '#71717A',

  // Borders
  border: '#E5E5EA',
  borderLight: '#F1F1F4',

  // Status colors
  statusIn: '#D4AF37',
  statusSold: '#15803D',
  profit: '#15803D',
  profitLight: '#DCFCE7',
  loss: '#DC2626',
  lossLight: '#FEE2E2',
  // Solid backgrounds that carry white text
  profitFill: '#15803D',
  lossFill: '#DC2626',

  // Shadows - Modern elevation
  shadow: 'rgba(0, 0, 0, 0.05)',
  shadowLight: 'rgba(0, 0, 0, 0.02)',
  shadowMedium: 'rgba(0, 0, 0, 0.1)',
  shadowDark: 'rgba(0, 0, 0, 0.15)',
  tabBarShadow: 'rgba(0, 0, 0, 0.08)',

  // Overlays
  overlay: 'rgba(0, 0, 0, 0.5)',

  // Input
  inputBg: '#F0EFE9',
  inputBorder: '#D1D1D6',
  inputPlaceholder: '#6B6B73',
};

export const darkTheme = {
  // Mode
  mode: 'dark',

  // Backgrounds
  primaryBg: '#121212',
  secondaryBg: '#1A1A1D',
  cardBg: '#1C1C1F',
  gradientBg: ['#1A1A1D', '#121212', '#0F0F12'],

  // Tab Bar
  tabBarBg: '#1A1A1D',
  tabBarActive: '#D4AF37',
  tabBarInactive: '#8E8E93',

  // Accents
  primaryAccent: '#D4AF37',
  accentText: '#D4AF37',
  onAccent: '#1A1A1D',
  primaryAccentLight: '#2E2A1A',
  sellButton: '#C9A227',
  sellButtonLight: '#2E2A1A',
  dangerButton: '#DC2626',
  dangerButtonLight: '#3B1111',
  successButton: '#15803D',
  successButtonLight: '#0A3D1F',

  // Text
  textPrimary: '#FFFFFF',
  textSecondary: '#A1A1AA',
  textTertiary: '#8E8E93',

  // Borders
  border: '#2A2A2E',
  borderLight: '#1C1C1F',

  // Status colors
  statusIn: '#D4AF37',
  statusSold: '#22C55E',
  profit: '#22C55E',
  profitLight: '#0A3D1F',
  loss: '#EF4444',
  lossLight: '#3B1111',
  // Solid backgrounds that carry white text (the bright green and red are for text and icons)
  profitFill: '#15803D',
  lossFill: '#DC2626',

  // Shadows - Modern elevation
  shadow: 'rgba(0, 0, 0, 0.3)',
  shadowLight: 'rgba(0, 0, 0, 0.15)',
  shadowMedium: 'rgba(0, 0, 0, 0.4)',
  shadowDark: 'rgba(0, 0, 0, 0.5)',
  tabBarShadow: 'rgba(0, 0, 0, 0.4)',

  // Overlays
  overlay: 'rgba(0, 0, 0, 0.75)',

  // Input
  inputBg: '#1C1C1F',
  inputBorder: '#2A2A2E',
  inputPlaceholder: '#8E8E93',
};

// Default export for backward compatibility (dark theme)
export const theme = darkTheme;

// Theme map for easy lookup
export const themes = {
  light: lightTheme,
  dark: darkTheme,
};

/**
 * Get theme by mode string
 */
export const getTheme = (mode) => {
  return themes[mode] || darkTheme;
};