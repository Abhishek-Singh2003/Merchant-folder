import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { config } from '../app/config';
import { tokenStore } from '../auth/tokenStore';

export const http = axios.create({
  baseURL: config.apiBaseUrl,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json'
  }
});

http.interceptors.request.use((request: InternalAxiosRequestConfig) => {
  const token = tokenStore.getAccessToken();
  if (token) {
    request.headers.Authorization = `Bearer ${token}`;
  }
  return request;
});

let refreshInFlight: Promise<string | null> | null = null;

http.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as (InternalAxiosRequestConfig & { _retry?: boolean }) | undefined;
    if (error.response?.status !== 401 || !original || original._retry) {
      return Promise.reject(error);
    }
    original._retry = true;
    refreshInFlight ??= tokenStore.refresh();
    const nextToken = await refreshInFlight.finally(() => {
      refreshInFlight = null;
    });
    if (!nextToken) {
      tokenStore.clear();
      return Promise.reject(error);
    }
    original.headers.Authorization = `Bearer ${nextToken}`;
    return http(original);
  }
);

export function apiErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const details = error.response?.data as { details?: string[]; error?: string } | undefined;
    return details?.details?.[0] ?? details?.error ?? error.message;
  }
  return 'Something went wrong';
}
