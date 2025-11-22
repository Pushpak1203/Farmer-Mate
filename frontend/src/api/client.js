import axios from 'axios';
import { Platform } from 'react-native';

// Determine the correct base URL based on the platform
// IMPORTANT: If using Expo Go on a physical device, use your computer's LAN IP
// Find your LAN IP by running: ipconfig (Windows) or ifconfig (Mac/Linux)
// Your current LAN IP appears to be: 10.176.49.99

// Uncomment ONE of these options based on your setup:
// Option 1: For physical device (Expo Go) - Use your LAN IP
const PHYSICAL_DEVICE_IP = '10.176.49.99'; // Change this to your computer's LAN IP if different

// Option 2: Uncomment this line to manually set a specific IP
// const BASE_URL = 'http://YOUR_LAN_IP:3000';

const getBaseURL = () => {
  // For Android emulator
  if (Platform.OS === 'android') {
    // Check if running on emulator (10.0.2.2) or physical device
    // You can change this to your computer's LAN IP for physical devices
    return `http://${PHYSICAL_DEVICE_IP}:3000`;
    // Uncomment below for Android emulator:
    // return 'http://10.0.2.2:3000';
  }
  
  // For iOS simulator or web
  if (Platform.OS === 'ios') {
    return `http://${PHYSICAL_DEVICE_IP}:3000`;
    // Uncomment below for iOS simulator:
    // return 'http://localhost:3000';
  }
  
  // Default for web or other platforms
  return `http://${PHYSICAL_DEVICE_IP}:3000`;
};

const BASE_URL = getBaseURL();

// Log the base URL for debugging (remove in production)
console.log('API Base URL:', BASE_URL);

const instance = axios.create({ baseURL: BASE_URL, timeout: 10000 });

let authToken = null;

instance.interceptors.request.use((config) => {
  if (authToken) {
    config.headers.Authorization = `Bearer ${authToken}`;
  }
  return config;
});

instance.interceptors.response.use(
  (r) => r.data,
  (err) => {
    if (err.code === 'ECONNREFUSED' || err.code === 'NETWORK_ERROR') {
      return Promise.reject({ 
        error: 'Cannot connect to server. Make sure the backend server is running on port 3000.' 
      });
    }
    if (err.message === 'Network Error' || !err.response) {
      return Promise.reject({ 
        error: 'Network error. Check your connection and ensure the backend server is running.' 
      });
    }
    const message = err?.response?.data || { error: err.message || 'Network error' };
    return Promise.reject(message);
  }
);

const api = {
  setToken: (t) => { authToken = t; },
  get: async (url, params) => await instance.get(url, { params }),
  post: async (url, data) => await instance.post(url, data),
  del: async (url) => await instance.delete(url),
  patch: async (url, data) => await instance.patch(url, data),
};

export default api;


