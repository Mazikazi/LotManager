import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Switch } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../utils/ThemeContext';
import { createShadow, spacing, radius } from '../utils/spacing';
import GradientBackground from '../components/GradientBackground';

const MENU_ITEMS = [
    {
        section: 'Tools',
        items: [
            { key: 'Settings', icon: 'cog-outline', label: 'Settings', subtitle: 'Customize fields & preferences', screen: 'Settings' },
            { key: 'ProfitBreakdown', icon: 'chart-bar', label: 'Profit Breakdown', subtitle: 'Detailed profit analysis', screen: 'ProfitBreakdown' },
        ],
    },
];

export default function MoreScreen({ navigation }) {
    const { theme, isDark, toggleTheme } = useTheme();
    const styles = createStyles(theme);

    const handlePress = (screen) => {
        navigation.navigate(screen);
    };

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: theme.primaryBg }} edges={['top']}>
            <GradientBackground>
                <ScrollView style={styles.container}>
                    <View style={styles.content}>
                        {/* Header */}
                        <Text style={styles.header}>More</Text>

                        {/* Theme Toggle Card */}
                        <View style={styles.themeCard}>
                            <View style={styles.themeRow}>
                                <View style={styles.menuIconContainer}>
                                    <MaterialCommunityIcons
                                        name={isDark ? 'weather-night' : 'white-balance-sunny'}
                                        size={22}
                                        color={theme.primaryAccent}
                                    />
                                </View>
                                <View style={styles.menuTextContainer}>
                                    <Text style={styles.menuLabel}>Dark Mode</Text>
                                    <Text style={styles.menuSubtitle}>
                                        {isDark ? 'Dark theme active' : 'Light theme active'}
                                    </Text>
                                </View>
                                <Switch
                                    value={isDark}
                                    onValueChange={toggleTheme}
                                    trackColor={{ false: theme.border, true: theme.primaryAccent }}
                                    thumbColor={isDark ? theme.textPrimary : '#FFFFFF'}
                                />
                            </View>
                        </View>

                        {/* Menu Sections */}
                        {MENU_ITEMS.map((section) => (
                            <View key={section.section} style={styles.section}>
                                <Text style={styles.sectionTitle}>{section.section}</Text>
                                <View style={styles.sectionCard}>
                                    {section.items.map((item, index) => (
                                        <TouchableOpacity
                                            key={item.key}
                                            style={[
                                                styles.menuItem,
                                                index < section.items.length - 1 && styles.menuItemBorder,
                                            ]}
                                            onPress={() => handlePress(item.screen)}
                                            activeOpacity={0.7}
                                        >
                                            <View style={styles.menuIconContainer}>
                                                <MaterialCommunityIcons
                                                    name={item.icon}
                                                    size={22}
                                                    color={theme.primaryAccent}
                                                />
                                            </View>
                                            <View style={styles.menuTextContainer}>
                                                <Text style={styles.menuLabel}>{item.label}</Text>
                                                <Text style={styles.menuSubtitle}>{item.subtitle}</Text>
                                            </View>
                                            <MaterialCommunityIcons
                                                name="chevron-right"
                                                size={22}
                                                color={theme.textTertiary}
                                            />
                                        </TouchableOpacity>
                                    ))}
                                </View>
                            </View>
                        ))}
                    </View>
                </ScrollView>
            </GradientBackground>
        </SafeAreaView>
    );
}

const createStyles = (theme) =>
    StyleSheet.create({
        container: {
            flex: 1,
            backgroundColor: theme.primaryBg,
        },
        content: {
            padding: spacing.lg,
            paddingTop: spacing.xxl,
        },
        header: {
            fontSize: 28,
            fontWeight: 'bold',
            color: theme.textPrimary,
            marginBottom: spacing.xxl,
        },
        themeCard: {
            backgroundColor: theme.cardBg,
            borderRadius: radius.lg,
            padding: spacing.lg,
            marginBottom: spacing.xxl,
            ...createShadow(theme, 'medium'),
        },
        themeRow: {
            flexDirection: 'row',
            alignItems: 'center',
        },
        section: {
            marginBottom: spacing.xxl,
        },
        sectionTitle: {
            fontSize: 13,
            fontWeight: '700',
            color: theme.textTertiary,
            textTransform: 'uppercase',
            letterSpacing: 0.8,
            marginBottom: spacing.sm,
            marginLeft: spacing.xs,
        },
        sectionCard: {
            backgroundColor: theme.cardBg,
            borderRadius: radius.lg,
            ...createShadow(theme, 'medium'),
        },
        menuItem: {
            flexDirection: 'row',
            alignItems: 'center',
            padding: spacing.lg,
        },
        menuItemBorder: {
            borderBottomWidth: StyleSheet.hairlineWidth,
            borderBottomColor: theme.borderLight,
        },
        menuIconContainer: {
            width: 40,
            height: 40,
            borderRadius: radius.sm,
            backgroundColor: theme.primaryAccentLight,
            justifyContent: 'center',
            alignItems: 'center',
            marginRight: spacing.md,
        },
        menuTextContainer: {
            flex: 1,
        },
        menuLabel: {
            fontSize: 16,
            fontWeight: '600',
            color: theme.textPrimary,
            marginBottom: 2,
        },
        menuSubtitle: {
            fontSize: 13,
            color: theme.textSecondary,
        },
    });
