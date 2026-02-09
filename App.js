
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useEffect } from 'react';
import { initDB } from './src/db/database';

import PinScreen from './src/screens/PinScreen';
import HomeScreen from './src/screens/HomeScreen';
import AddCarScreen from './src/screens/AddCarScreen';
import CarListScreen from './src/screens/CarListScreen';
import SoldCarsScreen from './src/screens/SoldCarsScreen';

const Stack = createNativeStackNavigator();

export default function App() {
  useEffect(() => initDB(), []);

  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen name="PIN" component={PinScreen} />
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="AddCar" component={AddCarScreen} />
        <Stack.Screen name="Cars" component={CarListScreen} />
        <Stack.Screen name="SoldCars" component={SoldCarsScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
