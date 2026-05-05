import AsyncStorage from '@react-native-async-storage/async-storage';

const BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000/api';

const getToken = async () => {
  return await AsyncStorage.getItem('token');
};

const request = async (endpoint, options = {}) => {
  const token = await getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  const data = await response.json();

  if (!response.ok) {
    throw { status: response.status, message: data.message || 'Erreur réseau', data };
  }

  return data;
};

export const authApi = {
  register: (body) => request('/auth/register', { method: 'POST', body }),
  verifyOTP: (body) => request('/auth/verify-otp', { method: 'POST', body }),
  resendOTP: (body) => request('/auth/resend-otp', { method: 'POST', body }),
  login: (body) => request('/auth/login', { method: 'POST', body }),
  socialLogin: (body) => request('/auth/social-login', { method: 'POST', body }),
  forgotPassword: (body) => request('/auth/forgot-password', { method: 'POST', body }),
  resetPassword: (body) => request('/auth/reset-password', { method: 'POST', body }),
  acceptTerms: () => request('/auth/accept-terms', { method: 'POST' }),
};

export const appointmentApi = {
  getAll: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/appointments${query ? `?${query}` : ''}`);
  },
  getOne: (id) => request(`/appointments/${id}`),
  create: (body) => request('/appointments', { method: 'POST', body }),
  confirm: (id) => request(`/appointments/${id}/confirm`, { method: 'PATCH' }),
  cancel: (id) => request(`/appointments/${id}/cancel`, { method: 'PATCH' }),
  getAvailableSlots: (date) => request(`/appointments/available-slots?date=${date}`),
};

export const userApi = {
  getMe: () => request('/users/me'),
  updateMe: (body) => request('/users/me', { method: 'PATCH', body }),
};
