import { ApiService } from './api';
import type { AuthResponse } from '../types';

export interface AuthApiServiceInterface {
  login(provider: string, nickname: string, avatar: string): Promise<AuthResponse>;
  logout(): Promise<void>;
}

export class AuthApiService extends ApiService {
  static async login(provider: string, nickname: string, avatar: string): Promise<AuthResponse> {
    return this.request<AuthResponse>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ provider, nickname, avatar }),
    });
  }

  static async logout(): Promise<void> {
    await this.request('/api/auth/logout', {
      method: 'POST',
    });
  }
}