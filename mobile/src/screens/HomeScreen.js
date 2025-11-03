import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function HomeScreen({ navigation }) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>SmartBill Studio</Text>
      
      <TouchableOpacity 
        style={styles.button}
        onPress={() => navigation.navigate('Invoice')}
      >
        <Ionicons name="receipt" size={24} color="white" />
        <Text style={styles.buttonText}>Generate Invoice</Text>
      </TouchableOpacity>

      <TouchableOpacity 
        style={styles.button}
        onPress={() => navigation.navigate('Settings')}
      >
        <Ionicons name="settings" size={24} color="white" />
        <Text style={styles.buttonText}>Shop Settings</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#f5f5f5' },
  title: { fontSize: 28, fontWeight: 'bold', textAlign: 'center', marginBottom: 40 },
  button: { 
    backgroundColor: '#3b82f6', 
    padding: 20, 
    borderRadius: 10, 
    flexDirection: 'row', 
    alignItems: 'center', 
    marginBottom: 15 
  },
  buttonText: { color: 'white', fontSize: 18, marginLeft: 10 }
});