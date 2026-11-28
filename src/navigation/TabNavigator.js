import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Platform, StyleSheet, View, Text } from 'react-native';
import { useTheme } from '../utils/ThemeContext';
import { createShadow } from '../utils/spacing';

// Screens
import HomeScreen from '../screens/HomeScreen';
import CarListScreen from '../screens/CarListScreen';
import AddCarScreen from '../screens/AddCarScreen';
import SoldCarsScreen from '../screens/SoldCarsScreen';
import MoreScreen from '../screens/MoreScreen';

const Tab = createBottomTabNavigator();

/**
 * Modern bottom tab navigator with theme-aware styling.
 * Features:
 * - Soft shadow elevation
 * - No borders
 * - Active pill indicator
 * - Theme-aware colors
 */
export default function TabNavigator() {
  const { theme } = useTheme();

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: theme.tabBarBg,
          borderTopWidth: 0,
          height: Platform.OS === 'ios' ? 88 : 65,
          paddingBottom: Platform.OS === 'ios' ? 28 : 8,
          paddingTop: 8,
          ...createShadow(theme, 'tabBar'),
        },
        tabBarAllowFontScaling: false,
        tabBarActiveTintColor: theme.tabBarActive,
        tabBarInactiveTintColor: theme.tabBarInactive,
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
          marginTop: 4,
        },
        tabBarIconStyle: {
          marginTop: 2,
        },
      }}
    >
      <Tab.Screen
        name="HomeTab"
        component={HomeScreen}
        options={{
          tabBarLabel: 'Home',
          tabBarIcon: ({ color, focused }) => (
            <TabIcon
              name="view-dashboard"
              color={color}
              focused={focused}
              theme={theme}
            />
          ),
        }}
      />
      <Tab.Screen
        name="CarsTab"
        component={CarListScreen}
        options={{
          tabBarLabel: 'Cars',
          tabBarIcon: ({ color, focused }) => (
            <TabIcon
              name="car"
              color={color}
              focused={focused}
              theme={theme}
            />
          ),
        }}
      />
      <Tab.Screen
        name="AddTab"
        component={AddCarScreen}
        options={{
          tabBarLabel: 'Add',
          tabBarIcon: ({ color, focused }) => (
            <TabIcon
              name="plus-circle"
              color={color}
              focused={focused}
              theme={theme}
            />
          ),
        }}
      />
      <Tab.Screen
        name="SoldTab"
        component={SoldCarsScreen}
        options={{
          tabBarLabel: 'Sold',
          tabBarIcon: ({ color, focused }) => (
            <TabIcon
              name="check-circle"
              color={color}
              focused={focused}
              theme={theme}
            />
          ),
        }}
      />
      <Tab.Screen
        name="MoreTab"
        component={MoreScreen}
        options={{
          tabBarLabel: 'More',
          tabBarIcon: ({ color, focused }) => (
            <TabIcon
              name="dots-horizontal"
              color={color}
              focused={focused}
              theme={theme}
            />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

/**
 * Custom tab icon with optional pill indicator for active state.
 */
function TabIcon({ name, color, focused, theme }) {
  return (
    <View style={styles.iconContainer}>
      {focused && (
        <View style={[styles.pillIndicator, { backgroundColor: theme.primaryAccentLight }]} />
      )}
      <MaterialCommunityIcons
        name={name}
        size={24}
        color={color}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  iconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  pillIndicator: {
    position: 'absolute',
    top: -6,
    width: 32,
    height: 4,
    borderRadius: 2,
  },
});