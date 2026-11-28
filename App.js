import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useEffect } from 'react';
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

function AppNavigator() {
  const { theme } = useTheme();

  useEffect(() => {
    initDB();
  }, []);

  return (
    <NavigationContainer>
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