import React, { useEffect, useState } from 'react';
import { View, FlatList, Image } from 'react-native';
import { Appbar, Button, Card, Text } from 'react-native-paper';
import { useAuth } from '../context/AuthContext';
import api from '../api/client';

export default function OwnerDashboard({ navigation }) {
  const { logout } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const data = await api.get('/equipment/mine');
      setItems(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const unsub = navigation.addListener('focus', load);
    return unsub;
  }, [navigation]);

  const remove = async (id) => {
    await api.del(`/equipment/${id}`);
    load();
  };

  return (
    <View style={{ flex: 1 }}>
      <Appbar.Header>
        <Appbar.Content title="My Equipment" />
        <Appbar.Action icon="cart" onPress={() => navigation.navigate('Orders')} />
        <Appbar.Action icon="logout" onPress={logout} />
      </Appbar.Header>
      <View style={{ padding: 12 }}>
        <Button mode="contained" onPress={() => navigation.navigate('AddEquipment')} style={{ marginBottom: 12 }}>Add Equipment</Button>
        <FlatList
          data={items}
          refreshing={loading}
          onRefresh={load}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => (
            <Card style={{ marginBottom: 12 }}>
              {item.image_base64 ? (
                <Image source={{ uri: `data:image/jpeg;base64,${item.image_base64}` }} style={{ height: 160 }} />
              ) : null}
              <Card.Title title={item.title} subtitle={`₹${item.price_per_day}/day`} />
              <Card.Actions>
                <Button onPress={() => remove(item.id)}>Delete</Button>
              </Card.Actions>
            </Card>
          )}
          ListEmptyComponent={<Text>No equipment yet</Text>}
        />
      </View>
    </View>
  );
}


