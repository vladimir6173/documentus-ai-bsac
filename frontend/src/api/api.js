// src/api.js
import axios from 'axios';

const API_BASE_URL = 'https://bf617308537e.ngrok-free.app/api'; // Замените на ваш базовый URL API

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const getChats = async (page = 1, limit = 20) => {
  try {
    const response = await api.get('/chats/', {
      params: { page, limit },
    });
    return response.data.chats;
  } catch (error) {
    console.error('Error fetching chats:', error);
    throw error;
  }
};

export const createChat = async (name) => {
  try {
    const response = await api.post('/chats/', { name });
    return response.data;
  } catch (error) {
    console.error('Error creating chat:', error);
    throw error;
  }
};

export const getChatMessages = async (chatId, page = 1, limit = 20) => {
  try {
    const response = await api.get(`/chats/${chatId}/messages`, {
      params: { page, limit },
    });
    return response.data.messages;
  } catch (error) {
    console.error(`Error fetching messages for chat ${chatId}:`, error);
    throw error;
  }
};

export const sendMessage = async (
        message) => {
  try {
    const response = await api.post(`/message`, JSON.stringify(message));
    return response.data;
  } catch (error) {
    console.error(`Error sending message to chat ${chatId}:`, error);
    throw error;
  }
};

export const getFiles = async () => {
  try {
    const response = await api.post('/files');
    return response;
  } catch (error) {
    console.error('Error fetching chats:', error);
    throw error;
  }
};
