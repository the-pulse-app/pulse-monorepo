import type { ApiClient } from './client';
import type {
    Category,
    CreateCategoryRequest,
    UpdateCategoryRequest,
} from '../types/index';

export class CategoryApi {
    constructor(private client: ApiClient) { }

    async createCategory(data: CreateCategoryRequest) {
        return this.client.post<Category>('/categories', data);
    }

    async getCategories() {
        return this.client.get<Category[]>('/categories');
    }

    async getCategoryById(id: string) {
        return this.client.get<Category>(`/categories/${id}`);
    }

    async updateCategory(id: string, data: UpdateCategoryRequest) {
        return this.client.put<Category>(`/categories/${id}`, data);
    }

    async deleteCategory(id: string) {
        return this.client.delete(`/categories/${id}`);
    }
}
