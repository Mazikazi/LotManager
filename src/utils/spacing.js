/**
 * Consistent spacing and border radius scale for modern UI.
 * Based on 4px grid system for visual consistency.
 */

// Spacing scale (4px base unit)
export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

// Border radius scale
export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  full: 9999, // For pill shapes
};

// Shadow styles for cards (platform-aware)
export const createShadow = (theme, level = 'medium') => {
  const shadows = {
    none: {
      shadowColor: 'transparent',
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0,
      shadowRadius: 0,
      elevation: 0,
    },
    small: {
      shadowColor: theme.shadow,
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 1,
      shadowRadius: 4,
      elevation: 2,
    },
    medium: {
      shadowColor: theme.shadowMedium,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 1,
      shadowRadius: 8,
      elevation: 3,
    },
    large: {
      shadowColor: theme.shadowMedium,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 1,
      shadowRadius: 12,
      elevation: 6,
    },
    tabBar: {
      shadowColor: theme.tabBarShadow,
      shadowOffset: { width: 0, height: -2 },
      shadowOpacity: 1,
      shadowRadius: 10,
      elevation: 10,
    },
  };

  return shadows[level] || shadows.medium;
};

// Modern card style generator
export const createCardStyle = (theme, options = {}) => {
  const {
    padding = spacing.lg,
    borderRadius = radius.lg,
    shadowLevel = 'medium',
  } = options;

  return {
    backgroundColor: theme.cardBg,
    borderRadius,
    padding,
    ...createShadow(theme, shadowLevel),
  };
};

export default {
  spacing,
  radius,
  createShadow,
  createCardStyle,
};