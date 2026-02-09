
import { View, Button } from 'react-native';
export default function HomeScreen({ navigation }) {
  return (
    <View style={{ padding: 20 }}>
      <Button title="Add Car" onPress={() => navigation.navigate('AddCar')} />
      <Button title="Cars In Stock" onPress={() => navigation.navigate('Cars')} />
      <Button title="Sold Cars" onPress={() => navigation.navigate('SoldCars')} />
    </View>
  );
}
