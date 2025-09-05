import type { ApiClient } from './client';
import type {
    User,
    PaginatedResponse,
    PaginationParams,
} from '../types/index';

export class UserApi {
    constructor(private client: ApiClient) { }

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
