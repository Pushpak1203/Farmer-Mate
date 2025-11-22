import React, { useEffect, useState } from 'react';
import { View, FlatList } from 'react-native';
import { Appbar, Button, Card, Text } from 'react-native-paper';
import { useAuth } from '../context/AuthContext';
import api from '../api/client';

export default function AdminDashboard() {
  const { logout } = useAuth();
  const [pending, setPending] = useState([]);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const data = await api.get('/admin/pending-owners');
      setPending(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const decide = async (id, approved) => {
    await api.post(`/admin/approve/${id}`, { approved });
    load();
  };

  return (
    <View style={{ flex: 1 }}>
      <Appbar.Header>
        <Appbar.Content title="Admin" />
        <Appbar.Action icon="logout" onPress={logout} />
      </Appbar.Header>
      <View style={{ padding: 12 }}>
        <Text variant="titleLarge" style={{ marginBottom: 12 }}>Pending Owners</Text>
        <FlatList
          data={pending}
          refreshing={loading}
          onRefresh={load}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => (
            <Card style={{ marginBottom: 12 }}>
              <Card.Title title={item.name} subtitle={item.email} />
              <Card.Actions>
                <Button onPress={() => decide(item.id, true)}>Approve</Button>
                <Button onPress={() => decide(item.id, false)}>Reject</Button>
              </Card.Actions>
            </Card>
          )}
          ListEmptyComponent={<Text>No pending owners</Text>}
        />
      </View>
    </View>
  );
}


