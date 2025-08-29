import type { ApiClient } from './client.js';
import type {
  User,
  AuthTokens,
  LoginRequest,
  RegisterRequest,
  PulseData,
  PaginatedResponse,
  PaginationParams,
} from '../types/index.js';

export class AuthApi {
  constructor(private client: ApiClient) {}

  async login(credentials: LoginRequest) {
    return this.client.post<AuthTokens>('/auth/login', credentials);
  }

  async register(userData: RegisterRequest) {
    return this.client.post<User>('/auth/register', userData);
  }

  async refreshToken(refreshToken: string) {
    return this.client.post<AuthTokens>('/auth/refresh', { refreshToken });
  }

  async logout() {
    return this.client.post('/auth/logout');
  }

  async getProfile() {
    return this.client.get<User>('/auth/profile');
  }
}

export class PulseApi {
  constructor(private client: ApiClient) {}

  async getPulseData(params?: PaginationParams) {
    return this.client.get<PaginatedResponse<PulseData>>('/pulse', { params });
  }

  async createPulseData(data: Omit<PulseData, 'id' | 'userId'>) {
    return this.client.post<PulseData>('/pulse', data);
  }

  async getPulseById(id: string) {
    return this.client.get<PulseData>(`/pulse/${id}`);
  }

  async updatePulse(id: string, data: Partial<PulseData>) {
    return this.client.put<PulseData>(`/pulse/${id}`, data);
  }

  async deletePulse(id: string) {
    return this.client.delete(`/pulse/${id}`);
  }

  async getUserPulseData(userId: string, params?: PaginationParams) {
    return this.client.get<PaginatedResponse<PulseData>>(`/pulse/user/${userId}`, { params });
  }
}

export class UserApi {
  constructor(private client: ApiClient) {}

  async getUsers(params?: PaginationParams) {
    return this.client.get<PaginatedResponse<User>>('/users', { params });
  }

  async getUserById(id: string) {
    return this.client.get<User>(`/users/${id}`);
  }

  async updateUser(id: string, data: Partial<User>) {
    return this.client.put<User>(`/users/${id}`, data);
  }

  async deleteUser(id: string) {
    return this.client.delete(`/users/${id}`);
  }
}