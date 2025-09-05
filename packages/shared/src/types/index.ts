export interface ApiResponse<T = any> {
  data: T;
  message?: string;
  success: boolean;
}

export interface ApiError {
  message: string;
  code?: string;
  status?: number;
}

export interface PaginationParams {
  page?: number;
  limit?: number;
  sort?: string;
  order?: 'asc' | 'desc';
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface User {
  id: string;
  email: string;
  name?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresAt: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  name?: string;
}

export interface PulseData {
  id: string;
  value: number;
  timestamp: string;
  userId: string;
  metadata?: Record<string, any>;
}

// Activity types
export interface Activity {
  id: string;
  organizerId: string;
  categoryId: string;
  date: string;
  description: string | null;
  banner: string | null;
  location: string | null;
  startDate: string;
  endDate: string;
  requiresDocumentation: boolean;
  status: 'draft' | 'published' | 'cancelled' | 'completed';
  badge: string | null;
  createdAt: string;
  updatedAt: string;
  organizer?: {
    id: string;
    userType: string;
  };
  category?: {
    id: string;
    name: string;
  };
  sellables?: Array<{
    id: string;
    type: string;
    name: string;
    description: string | null;
    price: number;
    quantity: number;
    transferable: boolean;
    visible: boolean;
  }>;
}

export interface CreateActivityRequest {
  organizerId: string;
  categoryId: string;
  date: string;
  description?: string;
  banner?: string;
  location?: string;
  startDate: string;
  endDate: string;
  requiresDocumentation?: boolean;
  status: 'draft' | 'published' | 'cancelled' | 'completed';
  badge?: string;
}

export interface UpdateActivityRequest {
  categoryId?: string;
  date?: string;
  description?: string;
  banner?: string;
  location?: string;
  startDate?: string;
  endDate?: string;
  requiresDocumentation?: boolean;
  status?: 'draft' | 'published' | 'cancelled' | 'completed';
  badge?: string;
}

export interface ActivityFilters {
  organizerId?: string;
  categoryId?: string;
  status?: 'draft' | 'published' | 'cancelled' | 'completed';
  upcoming?: boolean;
}

// Category types
export interface Category {
  id: string;
  name: string;
  banner?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCategoryRequest {
  name: string;
  banner: string;
}

export interface UpdateCategoryRequest {
  name: string;
  banner: string;
}