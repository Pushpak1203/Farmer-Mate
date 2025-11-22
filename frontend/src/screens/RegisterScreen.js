import React, { useState } from 'react';
import { View } from 'react-native';
import { Button, Text, TextInput, SegmentedButtons } from 'react-native-paper';
import { useAuth } from '../context/AuthContext';

export default function RegisterScreen({ navigation }) {
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('farmer');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const onSubmit = async () => {
    if (!name.trim() || !email.trim() || !password.trim()) {
      setError('Please fill in all fields');
      return;
    }
    setError(''); 
    setMessage(''); 
    setLoading(true);
    try {
      const res = await register({ name: name.trim(), email: email.trim(), password, role });
      if (!res.token) {
        setMessage(res.message || 'Registered. Await approval.');
      }
    } catch (e) {
      const errorMessage = e?.error || e?.message || 'Registration failed. Please try again.';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ flex: 1, padding: 16, justifyContent: 'center' }}>
      <Text variant="headlineLarge" style={{ marginBottom: 16 }}>Create account</Text>
      <SegmentedButtons
        value={role}
        onValueChange={setRole}
        style={{ marginBottom: 12 }}
        buttons={[
          { value: 'farmer', label: 'Farmer' },
          { value: 'owner', label: 'Owner' },
        ]}
      />
      <TextInput label="Name" value={name} onChangeText={setName} style={{ marginBottom: 8 }} />
      <TextInput label="Email" autoCapitalize="none" value={email} onChangeText={setEmail} style={{ marginBottom: 8 }} />
      <TextInput label="Password" secureTextEntry value={password} onChangeText={setPassword} style={{ marginBottom: 8 }} />
      {error ? <Text style={{ color: 'red', marginBottom: 8 }}>{error}</Text> : null}
      {message ? <Text style={{ color: 'green', marginBottom: 8 }}>{message}</Text> : null}
      <Button mode="contained" onPress={onSubmit} loading={loading}>Register</Button>
      <Button onPress={() => navigation.goBack()} style={{ marginTop: 8 }}>Back to login</Button>
    </View>
  );
}


