
import { View, TextInput, Button, Alert } from 'react-native';
import { useState } from 'react';

export default function PinScreen({ navigation }) {
  const [pin, setPin] = useState('');
  return (
    <View style={{ padding: 40 }}>
      <TextInput placeholder="Enter PIN" secureTextEntry keyboardType="numeric" onChangeText={setPin} />
      <Button title="Unlock" onPress={() => pin === '1234' ? navigation.replace('Home') : Alert.alert('Wrong PIN')} />
    </View>
  );
}
