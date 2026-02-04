import { ref } from 'vue';
import apiClient, { ApiResponse } from '../api/axiosInstance.js';
import { AxiosRequestConfig } from 'axios';

// Unified Composable for Vue.js
export function useApi<T = any>() {
  const data = ref<T | null>(null);
  const loading = ref<boolean>(false);
  const error = ref<string | null>(null);

  const request = async (
    method: 'get' | 'post' | 'put' | 'delete',
    url: string,
    payload?: any,
    config?: AxiosRequestConfig
  ) => {
    loading.value = true;
    error.value = null;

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

      data.value = response.data.data;
      return response.data;
    } catch (err: any) {
      const message = err.response?.data?.message || err.message || 'Something went wrong';
      error.value = message;
      throw err;
    } finally {
      loading.value = false;
    }
  };

  return {
    data,
    loading,
    error,
    get: (url: string, config?: AxiosRequestConfig) => request('get', url, null, config),
    post: (url: string, payload: any, config?: AxiosRequestConfig) => request('post', url, payload, config),
    put: (url: string, payload: any, config?: AxiosRequestConfig) => request('put', url, payload, config),
    del: (url: string, config?: AxiosRequestConfig) => request('delete', url, null, config),
  };
}
