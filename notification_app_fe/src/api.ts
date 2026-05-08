import axios from 'axios';
import type { AxiosResponse } from 'axios';
import type { Notification } from './types';

type NotificationListResponse = {
  data: Notification[];
};

type FrontendEnv = ImportMetaEnv & {
  VITE_API_URL?: string;
  VITE_API_TOKEN?: string;
};

const env = import.meta.env as FrontendEnv;

// Local defaults keep the app working without extra setup.
const API_URL = env.VITE_API_URL?.trim() || 'http://localhost:8000/api';
const API_TOKEN = env.VITE_API_TOKEN?.trim() || 'test-token-for-local';

const api = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  headers: {
    Authorization: `Bearer ${API_TOKEN}`,
  }
});

const unwrapNotifications = (
  response: AxiosResponse<NotificationListResponse>
): Notification[] => {
  if (!Array.isArray(response.data?.data)) {
    throw new Error('Unexpected notifications response from the server.');
  }

  return response.data.data;
};

const getErrorMessage = (error: unknown, fallback: string): string => {
  if (axios.isAxiosError(error)) {
    const serverMessage =
      typeof error.response?.data?.error === 'string'
        ? error.response.data.error
        : undefined;

    return serverMessage || error.message || fallback;
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return fallback;
};

export const fetchAllNotifications = async (): Promise<Notification[]> => {
  try {
    const response = await api.get<NotificationListResponse>('/notifications');
    return unwrapNotifications(response);
  } catch (error) {
    throw new Error(
      getErrorMessage(error, 'Failed to load notifications.')
    );
  }
};

export const fetchPriorityNotifications = async (): Promise<Notification[]> => {
  try {
    const response = await api.get<NotificationListResponse>(
      '/notifications/priority',
      { params: { limit: 5 } }
    );
    return unwrapNotifications(response);
  } catch (error) {
    throw new Error(
      getErrorMessage(error, 'Failed to load priority notifications.')
    );
  }
};
