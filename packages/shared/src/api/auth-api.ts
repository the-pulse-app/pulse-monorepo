import type { ApiClient } from './client';
import type {
    User,
    AuthTokens,
    LoginRequest,
    RegisterRequest,
} from '../types/index';

export class AuthApi {
    constructor(private client: ApiClient) { }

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
