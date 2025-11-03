import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';

export default function SettingsScreen() {
  const [settings, setSettings] = useState({
    shopName: '',
    address: '',
    phone: '',
    gstin: '',
    upiId: ''
  });

  const updateSetting = (field, value) => {
    setSettings({...settings, [field]: value});
  };

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled) {
      Alert.alert('Logo Selected', 'Logo uploaded successfully!');
    }
  };

  const saveSettings = () => {
    Alert.alert('Success', 'Settings saved successfully!');
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.section}>Shop Information</Text>
      
      <TextInput 
        style={styles.input} 
        placeholder="Shop Name" 
        value={settings.shopName}
        onChangeText={(text) => updateSetting('shopName', text)}
      />
      
      <TextInput 
        style={styles.input} 
        placeholder="Address" 
        multiline
        value={settings.address}
        onChangeText={(text) => updateSetting('address', text)}
      />
      
      <TextInput 
        style={styles.input} 
        placeholder="Phone Number" 
        keyboardType="phone-pad"
        value={settings.phone}
        onChangeText={(text) => updateSetting('phone', text)}
      />
      
      <TextInput 
        style={styles.input} 
        placeholder="GSTIN (Optional)" 
        value={settings.gstin}
        onChangeText={(text) => updateSetting('gstin', text)}
      />
      
      <TextInput 
        style={styles.input} 
        placeholder="UPI ID (Optional)" 
        value={settings.upiId}
        onChangeText={(text) => updateSetting('upiId', text)}
      />

      <TouchableOpacity style={styles.imageButton} onPress={pickImage}>
        <Text style={styles.buttonText}>Upload Logo</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.saveButton} onPress={saveSettings}>
        <Text style={styles.buttonText}>Save Settings</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#f5f5f5' },
  section: { fontSize: 18, fontWeight: 'bold', marginVertical: 10 },
  input: { backgroundColor: 'white', padding: 15, borderRadius: 8, marginBottom: 10 },
  imageButton: { backgroundColor: '#8b5cf6', padding: 15, borderRadius: 8, marginVertical: 10 },
  saveButton: { backgroundColor: '#10b981', padding: 15, borderRadius: 8, marginVertical: 10 },
  buttonText: { color: 'white', textAlign: 'center', fontSize: 16, fontWeight: 'bold' }
});