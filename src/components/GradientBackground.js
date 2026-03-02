import React from 'react';
import { StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../utils/ThemeContext';

/**
 * Full-screen gradient background that replaces plain backgroundColor.
 * Wraps children in a LinearGradient using the theme's gradientBg colors.
 *
 * Usage:
 *   <GradientBackground>
 *     <ScrollView>...</ScrollView>
 *   </GradientBackground>
 */
export default function GradientBackground({ children, style }) {
    const { theme } = useTheme();

    return (
        <LinearGradient
            colors={theme.gradientBg}
            locations={[0, 0.5, 1]}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
            style={[styles.gradient, style]}
        >
            {children}
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    gradient: {
        flex: 1,
    },
});
