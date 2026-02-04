import { ref } from 'vue';
import apiClient from '../api/axiosInstance';

export function useApi() {
  const loading = ref(false);
  const error = ref<string | null>(null);

  const request = async <T>(method: 'get' | 'post' | 'put' | 'delete', url: string, data?: any) => {
    loading.value = true;
    error.value = null;
    try {
      const response = await apiClient.request<T>({
        method,
        url,
        data,
      });
      return response.data;
    } catch (err: any) {
      error.value = err.message || 'Something went wrong';
      throw err;
    } finally {
      loading.value = false;
    }
  };

  return {
    loading,
    error,
    request,
  };
}
