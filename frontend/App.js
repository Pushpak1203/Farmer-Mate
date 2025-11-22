import * as React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Provider as PaperProvider } from 'react-native-paper';
import { StatusBar } from 'expo-status-bar';
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import OwnerDashboard from './src/screens/OwnerDashboard';
import AddEquipmentScreen from './src/screens/AddEquipmentScreen';
import FarmerBrowseScreen from './src/screens/FarmerBrowseScreen';
import EquipmentDetailsScreen from './src/screens/EquipmentDetailsScreen';
import AdminDashboard from './src/screens/AdminDashboard';
import OrdersScreen from './src/screens/OrdersScreen';
import { AuthProvider, useAuth } from './src/context/AuthContext';

const Stack = createNativeStackNavigator();

function RootNavigator() {
  const { user } = useAuth();
  if (!user) {
    return (
      <Stack.Navigator>
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Register" component={RegisterScreen} />
      </Stack.Navigator>
    );
  }
  if (user.role === 'admin') {
    return (
      <Stack.Navigator>
        <Stack.Screen name="AdminDashboard" component={AdminDashboard} options={{ title: 'Admin' }} />
      </Stack.Navigator>
    );
  }
  if (user.role === 'owner') {
    return (
      <Stack.Navigator>
        <Stack.Screen name="OwnerDashboard" component={OwnerDashboard} options={{ title: 'My Equipment' }} />
        <Stack.Screen name="AddEquipment" component={AddEquipmentScreen} options={{ title: 'Add Equipment' }} />
        <Stack.Screen name="Orders" component={OrdersScreen} />
      </Stack.Navigator>
    );
  }
  return (
    <Stack.Navigator>
      <Stack.Screen name="Browse" component={FarmerBrowseScreen} />
      <Stack.Screen name="Details" component={EquipmentDetailsScreen} />
      <Stack.Screen name="Orders" component={OrdersScreen} />
    </Stack.Navigator>
  );
}

export default function App() {
  return (
    <PaperProvider>
      <AuthProvider>
        <NavigationContainer>
          <RootNavigator />
          <StatusBar style="auto" />
        </NavigationContainer>
      </AuthProvider>
    </PaperProvider>
  );
}


