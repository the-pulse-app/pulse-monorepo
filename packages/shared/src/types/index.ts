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
  locationId?: string;
  title: string;
  date: string;
  description: string | null;
  banner: string | null;
  images?: string[];
  location?: {
    id: string;
    name: string;
    address: string;
    latitude: number;
    longitude: number;
  } | null;
  startDate: string;
  endDate: string;
  requiresDocumentation: boolean;
  requiredItems: string[] | null;
  includedItems: string[] | null;
  status: 'draft' | 'published' | 'cancelled' | 'completed';
  badge: string | null;
  highlighted: boolean;
  createdAt: string;
  updatedAt: string;
  organizer?: {
    id: string;
    userType: string;
    name: string;
    avatar: string;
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
  organizerId?: string;
  categoryId: string;
  title: string;
  date: string;
  description?: string;
  banner?: string;
  images?: string[];
  location?: {
    name?: string;
    address: string;
    latitude: number;
    longitude: number;
  };
  startDate: string;
  endDate: string;
  requiresDocumentation?: boolean;
  requiredItems?: string[];
  includedItems?: string[];
  status: 'draft' | 'published' | 'cancelled' | 'completed';
  badge?: string;
  highlighted?: boolean;
}

export interface UpdateActivityRequest {
  categoryId?: string;
  title?: string;
  date?: string;
  description?: string;
  banner?: string;
  images?: string[];
  location?: {
    name?: string;
    address: string;
    latitude: number;
    longitude: number;
  };
  startDate?: string;
  endDate?: string;
  requiresDocumentation?: boolean;
  requiredItems?: string[];
  includedItems?: string[];
  status?: 'draft' | 'published' | 'cancelled' | 'completed';
  badge?: string;
  highlighted?: boolean;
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
