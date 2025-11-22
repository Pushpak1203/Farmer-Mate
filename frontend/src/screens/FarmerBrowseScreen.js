import React, { useEffect, useState } from 'react';
import { View, FlatList, Image } from 'react-native';
import { Appbar, Button, Card, Text } from 'react-native-paper';
import { useAuth } from '../context/AuthContext';
import api from '../api/client';

export default function FarmerBrowseScreen({ navigation }) {
  const { logout } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const data = await api.get('/equipment');
      setItems(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const unsub = navigation.addListener('focus', load);
    return unsub;
  }, [navigation]);

  return (
    <View style={{ flex: 1 }}>
      <Appbar.Header>
        <Appbar.Content title="Browse Equipment" />
        <Appbar.Action icon="cart" onPress={() => navigation.navigate('Orders')} />
        <Appbar.Action icon="logout" onPress={logout} />
      </Appbar.Header>
      <View style={{ padding: 12 }}>
        <FlatList
          data={items}
          refreshing={loading}
          onRefresh={load}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => (
            <Card style={{ marginBottom: 12 }} onPress={() => navigation.navigate('Details', { item })}>
              {item.image_base64 ? (
                <Image source={{ uri: `data:image/jpeg;base64,${item.image_base64}` }} style={{ height: 160 }} />
              ) : null}
              <Card.Title title={item.title} subtitle={`₹${item.price_per_day}/day`} />
            </Card>
          )}
          ListEmptyComponent={<Text>No equipment available</Text>}
        />
      </View>
    </View>
  );
}


