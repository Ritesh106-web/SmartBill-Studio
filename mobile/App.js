import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import HomeScreen from './src/screens/HomeScreen';
import InvoiceScreen from './src/screens/InvoiceScreen';
import SettingsScreen from './src/screens/SettingsScreen';

const Stack = createStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Home">
        <Stack.Screen name="Home" component={HomeScreen} options={{ title: 'SmartBill' }} />
        <Stack.Screen name="Invoice" component={InvoiceScreen} options={{ title: 'Generate Invoice' }} />
        <Stack.Screen name="Settings" component={SettingsScreen} options={{ title: 'Shop Settings' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}