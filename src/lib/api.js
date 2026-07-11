const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export class ApiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

async function request(endpoint, options = {}) {
  const token = typeof window !== 'undefined' ? localStorage.getItem('access_token') : null;
  
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (response.status === 401 && token && !endpoint.includes('/token/refresh/')) {
    // Handle token refresh logic here if needed, or simply log out
    const refreshed = await refreshToken();
    if (refreshed) {
      // Retry request with new token
      headers.Authorization = `Bearer ${localStorage.getItem('access_token')}`;
      const retryResponse = await fetch(`${BASE_URL}${endpoint}`, { ...options, headers });
      return handleResponse(retryResponse);
    }
  }

  return handleResponse(response);
}

async function handleResponse(response) {
  const isJson = response.headers.get('content-type')?.includes('application/json');
  const data = isJson ? await response.json() : null;

  if (!response.ok) {
    const error = (data && data.detail) || (data && data.invalid) || response.statusText;
    throw new ApiError(error, response.status, data);
  }

  return data;
}

async function refreshToken() {
  const refresh = localStorage.getItem('refresh_token');
  if (!refresh) {
    logout();
    return false;
  }

  try {
    const response = await fetch(`${BASE_URL}/token/refresh/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh }),
    });

    if (response.ok) {
      const data = await response.json();
      localStorage.setItem('access_token', data.access);
      return true;
    }
    
    logout();
    return false;
  } catch (error) {
    logout();
    return false;
  }
}

function logout() {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    window.dispatchEvent(new Event('auth-change'));
  }
}

export const api = {
  login: (username, password) => 
    request('/token/', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),
    
  register: (userData) => 
    request('/register/', {
      method: 'POST',
      body: JSON.stringify(userData),
    }),
    
  getChats: () => 
    request('/api/chat/', {
      method: 'GET',
    }),
    
  createChat: () => 
    request('/api/chat/', {
      method: 'POST',
      body: JSON.stringify({}),
    }),
    
  getChatHistory: (chatId) => 
    request(`/api/chat/${chatId}/`, {
      method: 'GET',
    }),
    
  sendMessage: (chatId, message) => 
    request(`/api/chat/${chatId}/`, {
      method: 'POST',
      body: JSON.stringify({ chat_request: message }),
    }),
    
  logout
};
