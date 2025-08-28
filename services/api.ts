const API_BASE_URL = 'http://localhost:3002/api';

// Get auth token from localStorage
const getAuthToken = (): string | null => {
  return localStorage.getItem('authToken');
};

// Set auth token in localStorage
const setAuthToken = (token: string): void => {
  localStorage.setItem('authToken', token);
};

// Remove auth token from localStorage
const removeAuthToken = (): void => {
  localStorage.removeItem('authToken');
};

// Create headers with auth token
const createHeaders = (includeAuth: boolean = true): HeadersInit => {
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  };

  if (includeAuth) {
    const token = getAuthToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  }

  return headers;
};

// Generic API request function
const apiRequest = async <T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> => {
  const url = `${API_BASE_URL}${endpoint}`;
  
  const response = await fetch(url, {
    ...options,
    headers: {
      ...createHeaders(),
      ...options.headers,
    },
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ error: 'Network error' }));
    throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
  }

  return response.json();
};

// Auth API
export const authAPI = {
  login: async (email: string, password: string) => {
    const response = await apiRequest<{
      message: string;
      user: any;
      token: string;
    }>('/auth/login', {
      method: 'POST',
      headers: createHeaders(false),
      body: JSON.stringify({ email, password }),
    });

    // Store token
    setAuthToken(response.token);
    return response;
  },

  register: async (userData: {
    name: string;
    email: string;
    password: string;
    role: string;
    age?: number;
    gender?: string;
    city?: string;
    province?: string;
    country?: string;
  }) => {
    const response = await apiRequest<{
      message: string;
      user: any;
      token: string;
    }>('/auth/register', {
      method: 'POST',
      headers: createHeaders(false),
      body: JSON.stringify(userData),
    });

    // Store token
    setAuthToken(response.token);
    return response;
  },

  resetPassword: async (email: string, newPassword: string) => {
    return apiRequest<{ message: string }>('/auth/reset-password', {
      method: 'POST',
      headers: createHeaders(false),
      body: JSON.stringify({ email, newPassword }),
    });
  },

  logout: () => {
    removeAuthToken();
  },
};

// Users API
export const usersAPI = {
  getAll: () => apiRequest<any[]>('/users'),
  
  getById: (id: string) => apiRequest<any>(`/users/${id}`),
  
  update: (id: string, updates: any) => 
    apiRequest<{ message: string; user: any }>(`/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    }),
  
  delete: (id: string) => 
    apiRequest<{ message: string }>(`/users/${id}`, {
      method: 'DELETE',
    }),
};

// Events API
export const eventsAPI = {
  getAll: () => apiRequest<any[]>('/events'),
  
  getById: (id: string) => apiRequest<any>(`/events/${id}`),
  
  create: (eventData: any) => 
    apiRequest<{ message: string; event: any }>('/events', {
      method: 'POST',
      body: JSON.stringify(eventData),
    }),
  
  update: (id: string, updates: any) => 
    apiRequest<{ message: string; event: any }>(`/events/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    }),
  
  delete: (id: string) => 
    apiRequest<{ message: string }>(`/events/${id}`, {
      method: 'DELETE',
    }),
};

// Transactions API
export const transactionsAPI = {
  getAll: () => apiRequest<any[]>('/transactions'),
  
  getById: (id: string) => apiRequest<any>(`/transactions/${id}`),
  
  create: (transactionData: {
    eventId: string;
    tierId: string;
    quantity: number;
  }) => 
    apiRequest<{ message: string; transaction: any }>('/transactions', {
      method: 'POST',
      body: JSON.stringify(transactionData),
    }),
  
  confirm: (id: string) => 
    apiRequest<{ message: string }>(`/transactions/${id}/confirm`, {
      method: 'PUT',
    }),
  
  cancel: (id: string) => 
    apiRequest<{ message: string }>(`/transactions/${id}/cancel`, {
      method: 'PUT',
    }),
  
  markAsUsed: (id: string) => 
    apiRequest<{ message: string }>(`/transactions/${id}/use`, {
      method: 'PUT',
    }),
};

// Health check
export const healthAPI = {
  check: () => apiRequest<{ status: string; message: string; timestamp: string }>('/health'),
};

export { getAuthToken, setAuthToken, removeAuthToken };
