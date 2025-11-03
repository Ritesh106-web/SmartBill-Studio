import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, Alert } from 'react-native';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

export default function InvoiceScreen() {
  const [customer, setCustomer] = useState({ name: '', phone: '', address: '' });
  const [items, setItems] = useState([{ name: '', qty: 1, price: 0 }]);

  const addItem = () => setItems([...items, { name: '', qty: 1, price: 0 }]);
  
  const updateItem = (index, field, value) => {
    const newItems = [...items];
    newItems[index][field] = field === 'qty' || field === 'price' ? parseFloat(value) || 0 : value;
    setItems(newItems);
  };

  const total = items.reduce((sum, item) => sum + (item.qty * item.price), 0);

  const generatePDF = async () => {
    const html = `
      ${shopSettings?.shopName ? `<h1>${shopSettings.shopName}</h1>` : ''}
      <h2>Invoice</h2>
      <p><strong>Customer:</strong> ${customer.name}</p>
      <p><strong>Phone:</strong> ${customer.phone}</p>
      <table border="1" style="width:100%">
        <tr><th>Item</th><th>Qty</th><th>Price</th><th>Total</th></tr>
        ${items.map(item => `
          <tr>
            <td>${item.name}</td>
            <td>${item.qty}</td>
            <td>₹${item.price}</td>
            <td>₹${item.qty * item.price}</td>
          </tr>
        `).join('')}
      </table>
      <h3>Total: ₹${total}</h3>
    `;
    
    const { uri } = await Print.printToFileAsync({ html });
    await Sharing.shareAsync(uri);
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.section}>Customer Details</Text>
      <TextInput 
        style={styles.input} 
        placeholder="Customer Name" 
        value={customer.name}
        onChangeText={(text) => setCustomer({...customer, name: text})}
      />
      <TextInput 
        style={styles.input} 
        placeholder="Phone" 
        value={customer.phone}
        onChangeText={(text) => setCustomer({...customer, phone: text})}
      />

      <Text style={styles.section}>Items</Text>
      {items.map((item, index) => (
        <View key={index} style={styles.itemRow}>
          <TextInput 
            style={[styles.input, {flex: 2}]} 
            placeholder="Item name" 
            value={item.name}
            onChangeText={(text) => updateItem(index, 'name', text)}
          />
          <TextInput 
            style={[styles.input, {flex: 1}]} 
            placeholder="Qty" 
            keyboardType="numeric"
            value={item.qty.toString()}
            onChangeText={(text) => updateItem(index, 'qty', text)}
          />
          <TextInput 
            style={[styles.input, {flex: 1}]} 
            placeholder="Price" 
            keyboardType="numeric"
            value={item.price.toString()}
            onChangeText={(text) => updateItem(index, 'price', text)}
          />
        </View>
      ))}

      <TouchableOpacity style={styles.addButton} onPress={addItem}>
        <Text style={styles.buttonText}>Add Item</Text>
      </TouchableOpacity>

      <Text style={styles.total}>Total: ₹{total}</Text>

      <TouchableOpacity style={styles.generateButton} onPress={generatePDF}>
        <Text style={styles.buttonText}>Generate PDF</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#f5f5f5' },
  section: { fontSize: 18, fontWeight: 'bold', marginVertical: 10 },
  input: { backgroundColor: 'white', padding: 15, borderRadius: 8, marginBottom: 10 },
  itemRow: { flexDirection: 'row', gap: 10 },
  addButton: { backgroundColor: '#10b981', padding: 15, borderRadius: 8, marginVertical: 10 },
  generateButton: { backgroundColor: '#3b82f6', padding: 15, borderRadius: 8, marginVertical: 10 },
  buttonText: { color: 'white', textAlign: 'center', fontSize: 16, fontWeight: 'bold' },
  total: { fontSize: 20, fontWeight: 'bold', textAlign: 'center', marginVertical: 10 }
});