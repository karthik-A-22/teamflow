
import { api, plainApi } from '../../lib/axios';

import type {
  LoginRequest,
  LoginResponse,
  AuthUser,
} from '../../types/auth.types';

interface RefreshResponse {
  message: string;
  accessToken: string;
}

export const authApi = {
  async login(data: LoginRequest): Promise<LoginResponse> {
    const response = await plainApi.post<LoginResponse>(
      '/auth/login',
      {
        email: data.email,
        password: data.password,
      },
    );

    return response.data;
  },

  async getProfile(): Promise<AuthUser> {
    const response = await api.get<AuthUser>(
      '/auth/profile',
    );

    return response.data;
  },

  async refresh(): Promise<string> {
    const response = await plainApi.post<RefreshResponse>(
      '/auth/refresh',
    );

    return response.data.accessToken;
  },

  async logout(): Promise<void> {
    await api.post('/auth/logout');
  },
};
