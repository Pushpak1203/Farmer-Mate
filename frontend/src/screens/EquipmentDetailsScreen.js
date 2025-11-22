import React, { useState } from 'react';
import { View, Image } from 'react-native';
import { Button, Text, TextInput } from 'react-native-paper';
import api from '../api/client';

export default function EquipmentDetailsScreen({ route, navigation }) {
  const { item } = route.params;
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const rent = async () => {
    setError(''); setMessage(''); setLoading(true);
    try {
      await api.post('/orders', { equipment_id: item.id, start_date: startDate, end_date: endDate });
      setMessage('Request sent');
      navigation.navigate('Orders');
    } catch (e) {
      setError(e.error || 'Failed to create order');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ flex: 1, padding: 16 }}>
      {item.image_base64 ? (
        <Image source={{ uri: `data:image/jpeg;base64,${item.image_base64}` }} style={{ height: 200, marginBottom: 12 }} />
      ) : null}
      <Text variant="headlineSmall" style={{ marginBottom: 6 }}>{item.title}</Text>
      <Text style={{ marginBottom: 12 }}>₹{item.price_per_day}/day</Text>
      <TextInput label="Start date (YYYY-MM-DD)" value={startDate} onChangeText={setStartDate} style={{ marginBottom: 8 }} />
      <TextInput label="End date (YYYY-MM-DD)" value={endDate} onChangeText={setEndDate} style={{ marginBottom: 8 }} />
      {error ? <Text style={{ color: 'red', marginBottom: 8 }}>{error}</Text> : null}
      {message ? <Text style={{ color: 'green', marginBottom: 8 }}>{message}</Text> : null}
      <Button mode="contained" onPress={rent} loading={loading}>Rent</Button>
    </View>
  );
}


