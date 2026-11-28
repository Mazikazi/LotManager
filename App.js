import { NavigationContainer, createNavigationContainerRef } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useEffect } from 'react';
import { AppState } from 'react-native';
import { initDB } from './src/db/database';
import { ThemeProvider, useTheme } from './src/utils/ThemeContext';
import { SettingsProvider } from './src/utils/SettingsContext';
import { ToastProvider } from './src/components/Toast';

import PinScreen from './src/screens/PinScreen';
import TabNavigator from './src/navigation/TabNavigator';
import CarDetailScreen from './src/screens/CarDetailScreen';
import ProfitBreakdownScreen from './src/screens/ProfitBreakdownScreen';
import SettingsScreen from './src/screens/SettingsScreen';

const Stack = createNativeStackNavigator();
const navigationRef = createNavigationContainerRef();

// Ask for fingerprint, face or phone PIN again when the app has been
// in the background for this long (not for a quick look at the camera or gallery).
const LOCK_AFTER_MS = 2 * 60 * 1000;

function AppNavigator() {
  const { theme } = useTheme();

  useEffect(() => {
    initDB();
  }, []);

  useEffect(() => {
    let leftAt = null;
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'background') {
        leftAt = Date.now();
      } else if (state === 'active') {
        const away = leftAt ? Date.now() - leftAt : 0;
        leftAt = null;
        if (
          away > LOCK_AFTER_MS &&
          navigationRef.isReady() &&
          navigationRef.getCurrentRoute()?.name !== 'PIN'
        ) {
          navigationRef.reset({ index: 0, routes: [{ name: 'PIN' }] });
        }
      }
    });
    return () => subscription.remove();
  }, []);

  return (
    <NavigationContainer ref={navigationRef}>
      <Stack.Navigator
        screenOptions={{
          headerStyle: {
            backgroundColor: theme.secondaryBg,
          },
          headerTintColor: theme.textPrimary,
          headerTitleStyle: {
            fontWeight: 'bold',
            fontSize: 18,
          },
          headerShadowVisible: false,
          contentStyle: {
            backgroundColor: theme.primaryBg,
          },
        }}
      >
        <Stack.Screen
          name="PIN"
          component={PinScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="MainTabs"
          component={TabNavigator}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="CarDetail"
          component={CarDetailScreen}
          options={{ title: 'Car Details' }}
        />
        <Stack.Screen
          name="ProfitBreakdown"
          component={ProfitBreakdownScreen}
          options={{ title: 'Profit Breakdown' }}
        />
        <Stack.Screen
          name="Settings"
          component={SettingsScreen}
          options={{ title: 'Settings' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <SettingsProvider>
        <ToastProvider>
          <AppNavigator />
        </ToastProvider>
      </SettingsProvider>
    </ThemeProvider>
  );
}