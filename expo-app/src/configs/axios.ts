import axios from 'axios';
import Toast from 'react-native-toast-message';
import i18n from './i18n';
import { useAuthStore } from '../store/authStore';

const API_URL = 'http://localhost:8080';

export const axiosInstance = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

axiosInstance.interceptors.request.use((config) => {
  const { accessToken } = useAuthStore.getState();

  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }

  return config;
});

axiosInstance.interceptors.response.use(
  (response) => {
    const isSuccess = response.status === 200 || response.status === 201;
    const message = response.data?.message;

    if (isSuccess && message) {
      const method = response.config.method?.toLowerCase();
      Toast.show({
        type: method === 'delete' ? 'info' : 'success',
        text1: message,
      });
    }

    return response;
  },
  async (error) => {
    const statusCode = error?.response?.status;

    if (statusCode === 401) {
      await useAuthStore.getState().logout();
    }

    const message =
      error?.response?.data?.message || i18n.t('errors.commonApi');

    Toast.show({
      type: 'error',
      text1: message,
    });

    return Promise.reject(error?.response?.data || error);
  },
);
