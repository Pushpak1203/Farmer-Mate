import React, { useEffect, useState } from 'react';
import { View, FlatList } from 'react-native';
import { Appbar, Button, Card, Text } from 'react-native-paper';
import { useAuth } from '../context/AuthContext';
import api from '../api/client';

export default function OrdersScreen({ navigation }) {
  const { user, logout } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const data = await api.get('/orders');
      setItems(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const unsub = navigation.addListener('focus', load);
    return unsub;
  }, [navigation]);

  const update = async (id, status) => {
    await api.patch(`/orders/${id}`, { status });
    load();
  };

  return (
    <View style={{ flex: 1 }}>
      <Appbar.Header>
        <Appbar.Content title="Orders" />
        <Appbar.Action icon="logout" onPress={logout} />
      </Appbar.Header>
      <View style={{ padding: 12 }}>
        <FlatList
          data={items}
          refreshing={loading}
          onRefresh={load}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => (
            <Card style={{ marginBottom: 12 }}>
              <Card.Title title={`Order #${item.id}`} subtitle={`${item.start_date} → ${item.end_date}`} />
              <Card.Content>
                <Text>Status: {item.status}</Text>
              </Card.Content>
              {user.role === 'owner' ? (
                <Card.Actions>
                  <Button onPress={() => update(item.id, 'accepted')}>Accept</Button>
                  <Button onPress={() => update(item.id, 'rejected')}>Reject</Button>
                  <Button onPress={() => update(item.id, 'completed')}>Complete</Button>
                </Card.Actions>
              ) : null}
            </Card>
          )}
          ListEmptyComponent={<Text>No orders</Text>}
        />
      </View>
    </View>
  );
}


