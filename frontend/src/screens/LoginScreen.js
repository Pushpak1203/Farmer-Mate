import React, { useState } from 'react';
import { View } from 'react-native';
import { Button, Text, TextInput } from 'react-native-paper';
import { useAuth } from '../context/AuthContext';

export default function LoginScreen({ navigation }) {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const onSubmit = async () => {
    if (!email.trim() || !password.trim()) {
      setError('Please enter both email and password');
      return;
    }
    setError(''); 
    setLoading(true);
    try {
      await login(email.trim(), password);
    } catch (e) {
      const errorMessage = e?.error || e?.message || 'Login failed. Please check your credentials.';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ flex: 1, padding: 16, justifyContent: 'center' }}>
      <Text variant="headlineLarge" style={{ marginBottom: 16 }}>Farmer Mate</Text>
      <TextInput label="Email" autoCapitalize="none" value={email} onChangeText={setEmail} style={{ marginBottom: 8 }} />
      <TextInput label="Password" secureTextEntry value={password} onChangeText={setPassword} style={{ marginBottom: 8 }} />
      {error ? <Text style={{ color: 'red', marginBottom: 8 }}>{error}</Text> : null}
      <Button mode="contained" onPress={onSubmit} loading={loading}>Login</Button>
      <Button onPress={() => navigation.navigate('Register')} style={{ marginTop: 8 }}>Create account</Button>
    </View>
  );
}


