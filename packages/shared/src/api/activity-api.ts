import type { ApiClient } from './client';
import type {
    Activity,
    CreateActivityRequest,
    UpdateActivityRequest,
    ActivityFilters,
} from '../types/index';

export class ActivityApi {
    constructor(private client: ApiClient) { }

    async createActivity(data: CreateActivityRequest) {
        return this.client.post<Activity>('/activities', data);
    }

    async getActivities(filters?: ActivityFilters) {
        const params: Record<string, any> = {};
        if (filters?.organizerId) params.organizerId = filters.organizerId;
        if (filters?.categoryId) params.categoryId = filters.categoryId;
        if (filters?.status) params.status = filters.status;
        if (filters?.upcoming) params.upcoming = filters.upcoming;

        return this.client.get<Activity[]>('/activities', { params });
    }

    async getUpcomingActivities() {
        return this.client.get<Activity[]>('/activities/upcoming');
    }

    async getActivitiesByOrganizer(organizerId: string) {
        return this.client.get<Activity[]>(`/activities/organizer/${organizerId}`);
    }

    async getActivitiesByCategory(categoryId: string) {
        return this.client.get<Activity[]>(`/activities/category/${categoryId}`);
    }

    async getActivityById(id: string) {
        return this.client.get<Activity>(`/activities/${id}`);
    }

    async updateActivity(id: string, data: UpdateActivityRequest) {
        return this.client.put<Activity>(`/activities/${id}`, data);
    }

    async deleteActivity(id: string) {
        return this.client.delete(`/activities/${id}`);
    }
}
