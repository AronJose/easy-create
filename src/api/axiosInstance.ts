import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse, AxiosError } from 'axios';

// Standardized Environment Variable
// Supports:
// - VITE_API_BASE_URL (Vite/Vue)
// - NEXT_PUBLIC_API_BASE_URL (Next.js)
// - EXPO_PUBLIC_API_BASE_URL (Expo)
// Helper to safely access env variables across Vite, Next via process.env (webpack), and Expo
const getEnv = (key: string, viteKey?: string) => {
  // Check for Vite's import.meta.env
  // @ts-ignore
  if (typeof import.meta !== 'undefined' && import.meta.env) {
    // @ts-ignore
    return import.meta.env[viteKey || key];
  }
  // Check for standard process.env (Next.js, Node, React Native/Expo)
  if (typeof process !== 'undefined' && process.env) {
    return process.env[key];
  }
  return undefined;
};

const API_BASE_URL =
  getEnv('VITE_API_BASE_URL', 'VITE_API_BASE_URL') ||
  getEnv('NEXT_PUBLIC_API_BASE_URL') ||
  getEnv('EXPO_PUBLIC_API_BASE_URL') ||
  'https://api.example.com';

// Generic API Response Wrapper
export interface ApiResponse<T = any> {
  success: boolean;
  data: T;
  message?: string;
  errors?: any;
}

class ApiClient {
  private instance: AxiosInstance;

  constructor() {
    this.instance = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      timeout: 10000,
    });

    this.initializeInterceptors();
  }

  private initializeInterceptors() {
    // Request Interceptor
    this.instance.interceptors.request.use(
      (config) => {
        // Shared Auth Logic: Get token from localStorage (Web) or SecureStore (Native)
        // This is a placeholder for the logic you'd inject
        const token = this.getToken(); 
        if (token && config.headers) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response Interceptor
    this.instance.interceptors.response.use(
      (response) => response,
      this.handleError
    );
  }

  // Abstraction for getting token - allows platform specific override
  private getToken(): string | null {
    if (typeof window !== 'undefined' && window.localStorage) {
       return window.localStorage.getItem('auth_token');
    }
    // In React Native, you would likely intercept this method or use a different storage mechanism
    return null; 
  }

  private handleError(error: AxiosError) {
    if (error.response) {
      // Server responded with a status code outside 2xx
      console.error('API Error:', error.response.status, error.response.data);
      if (error.response.status === 401) {
        // Handle Unauthorized (e.g., redirect to login)
      }
    } else if (error.request) {
      // Request made but no response received
      console.error('Network Error:', error.request);
    } else {
      console.error('Request Setup Error:', error.message);
    }
    return Promise.reject(error);
  }

  // REST Methods
  public async get<T>(url: string, config?: AxiosRequestConfig): Promise<AxiosResponse<ApiResponse<T>>> {
    return this.instance.get<ApiResponse<T>>(url, config);
  }

  public async post<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<AxiosResponse<ApiResponse<T>>> {
    return this.instance.post<ApiResponse<T>>(url, data, config);
  }

  public async put<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<AxiosResponse<ApiResponse<T>>> {
    return this.instance.put<ApiResponse<T>>(url, data, config);
  }

  public async delete<T>(url: string, config?: AxiosRequestConfig): Promise<AxiosResponse<ApiResponse<T>>> {
    return this.instance.delete<ApiResponse<T>>(url, config);
  }
}

export const apiClient = new ApiClient();
export default apiClient;
