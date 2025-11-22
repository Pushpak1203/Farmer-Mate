import React, { useState } from 'react';
import { View, Image } from 'react-native';
import { Button, TextInput, Text } from 'react-native-paper';
import * as ImagePicker from 'expo-image-picker';
import api from '../api/client';

export default function AddEquipmentScreen({ navigation }) {
  const [title, setTitle] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const pickImage = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({ base64: true, quality: 0.6 });
    if (!res.canceled && res.assets?.length) {
      setImage(res.assets[0]);
    }
  };

  const save = async () => {
    setLoading(true); setError('');
    try {
      await api.post('/equipment', {
        title,
        category,
        price_per_day: Number(price || '0'),
        image_base64: image?.base64 || '',
        description,
      });
      navigation.goBack();
    } catch (e) {
      setError(e.error || 'Failed to save');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ flex: 1, padding: 16 }}>
      <TextInput label="Title" value={title} onChangeText={setTitle} style={{ marginBottom: 8 }} />
      <TextInput label="Category" value={category} onChangeText={setCategory} style={{ marginBottom: 8 }} />
      <TextInput label="Price per day (₹)" value={price} onChangeText={setPrice} keyboardType="numeric" style={{ marginBottom: 8 }} />
      <TextInput label="Description" value={description} onChangeText={setDescription} multiline style={{ marginBottom: 8 }} />
      {image ? <Image source={{ uri: image.uri }} style={{ height: 160, marginBottom: 8 }} /> : null}
      {error ? <Text style={{ color: 'red', marginBottom: 8 }}>{error}</Text> : null}
      <Button onPress={pickImage} style={{ marginBottom: 8 }}>Pick Image</Button>
      <Button mode="contained" onPress={save} loading={loading}>Save</Button>
    </View>
  );
}


