import apiClient from '../axiosInstance.js';

export interface User {
  id: number;
  name: string;
  email: string;
}

export const userApi = {
  getUsers: () => apiClient.get<User[]>('/users'),
  getUser: (id: number) => apiClient.get<User>(`/users/${id}`),
};
