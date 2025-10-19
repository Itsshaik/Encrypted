import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_URL = 'https://YOUR_REPLIT_URL/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Token ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export const authAPI = {
  register: async (username, email, password, keys) => {
    const response = await api.post('/users/register/', {
      username,
      email,
      password,
      identity_key: keys.identityKey,
      pre_key: keys.preKey,
      signed_pre_key: keys.signedPreKey,
      signed_pre_key_signature: keys.signedPreKeySignature,
    });
    return response.data;
  },

  login: async (username, password) => {
    const response = await api.post('/users/login/', {
      username,
      password,
    });
    return response.data;
  },

  getUserPublicKeys: async (username) => {
    const response = await api.get(`/users/public-key/${username}/`);
    return response.data;
  },
};

export const messageAPI = {
  sendMessage: async (recipientUsername, encryptedContent, messageHeader) => {
    const response = await api.post('/messages/send/', {
      recipient_username: recipientUsername,
      encrypted_content: encryptedContent,
      message_header: messageHeader,
    });
    return response.data;
  },

  getConversation: async (username) => {
    const response = await api.get(`/messages/conversation/${username}/`);
    return response.data;
  },

  getUndeliveredMessages: async () => {
    const response = await api.get('/messages/undelivered/');
    return response.data;
  },
};

export const contactAPI = {
  getContacts: async () => {
    const response = await api.get('/users/contacts/');
    return response.data;
  },

  addContact: async (username) => {
    const response = await api.post('/users/contacts/', {
      contact_username: username,
    });
    return response.data;
  },

  searchUsers: async (query) => {
    const response = await api.get('/users/search/', {
      params: { q: query },
    });
    return response.data;
  },
};

export default api;
