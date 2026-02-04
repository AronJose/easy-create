import { useState, useCallback } from 'react';
import apiClient, { ApiResponse } from '../api/axiosInstance.js';
import { AxiosRequestConfig, AxiosError } from 'axios';

// Unified hook for React, Next.js, and React Native (Expo)
export function useApi<T = any>() {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const request = useCallback(async (
    method: 'get' | 'post' | 'put' | 'delete',
    url: string,
    payload?: any,
    config?: AxiosRequestConfig
  ) => {
    setLoading(true);
    setError(null);
    
    try {
      let response;
      switch (method) {
        case 'get':
          response = await apiClient.get<T>(url, config);
          break;
        case 'post':
          response = await apiClient.post<T>(url, payload, config);
          break;
        case 'put':
          response = await apiClient.put<T>(url, payload, config);
          break;
        case 'delete':
          response = await apiClient.delete<T>(url, config);
          break;
        default:
          throw new Error(`Unsupported method: ${method}`);
      }

      setData(response.data.data); // Assuming generic wrapper structure
      return response.data;
    } catch (err: any) {
      const message = err.response?.data?.message || err.message || 'Something went wrong';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Usage Wrappers
  const get = useCallback((url: string, config?: AxiosRequestConfig) => request('get', url, null, config), [request]);
  const post = useCallback((url: string, data: any, config?: AxiosRequestConfig) => request('post', url, data, config), [request]);
  const put = useCallback((url: string, data: any, config?: AxiosRequestConfig) => request('put', url, data, config), [request]);
  const del = useCallback((url: string, config?: AxiosRequestConfig) => request('delete', url, null, config), [request]);

  return {
    data,
    loading,
    error,
    request,
    get,
    post,
    put,
    del
  };
}
