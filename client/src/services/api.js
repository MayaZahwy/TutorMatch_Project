const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const TOKEN_KEY = 'tutormatch_token';

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

export async function apiRequest(path, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  const token = getToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  });

  let data = null;
  const text = await response.text();
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { message: text };
    }
  }

  if (!response.ok) {
    const error = new Error(data?.message || 'Request failed');
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

export const api = {
  register: (body) => apiRequest('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body) => apiRequest('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  me: () => apiRequest('/auth/me'),
  subjects: () => apiRequest('/subjects'),
  tutors: (query = '') => apiRequest(`/tutors${query}`),
  tutor: (id) => apiRequest(`/tutors/${id}`),
  tutorReviews: (id) => apiRequest(`/tutors/${id}/reviews`),
  tutorAvailability: (id, query = '') => apiRequest(`/tutors/${id}/availability${query}`),
  myTutor: () => apiRequest('/tutors/me'),
  createTutorProfile: (body) =>
    apiRequest('/tutors/me', { method: 'POST', body: JSON.stringify(body) }),
  updateTutorProfile: (body) =>
    apiRequest('/tutors/me', { method: 'PUT', body: JSON.stringify(body) }),
  setTutorSubjects: (subjectIds) =>
    apiRequest('/tutors/me/subjects', {
      method: 'PUT',
      body: JSON.stringify({ subjectIds }),
    }),
  myAvailability: () => apiRequest('/tutors/me/availability'),
  createAvailability: (body) =>
    apiRequest('/tutors/me/availability', { method: 'POST', body: JSON.stringify(body) }),
  updateAvailability: (slotId, body) =>
    apiRequest(`/tutors/me/availability/${slotId}`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    }),
  deleteAvailability: (slotId) =>
    apiRequest(`/tutors/me/availability/${slotId}`, { method: 'DELETE' }),
  createBooking: (body) =>
    apiRequest('/bookings', { method: 'POST', body: JSON.stringify(body) }),
  myBookings: () => apiRequest('/bookings/me'),
  tutorBookings: () => apiRequest('/bookings/tutor'),
  acceptBooking: (id) => apiRequest(`/bookings/${id}/accept`, { method: 'PATCH' }),
  rejectBooking: (id) => apiRequest(`/bookings/${id}/reject`, { method: 'PATCH' }),
  cancelBooking: (id) => apiRequest(`/bookings/${id}/cancel`, { method: 'PATCH' }),
  completeBooking: (id) => apiRequest(`/bookings/${id}/complete`, { method: 'PATCH' }),
  createReview: (body) =>
    apiRequest('/reviews', { method: 'POST', body: JSON.stringify(body) }),
  adminUsers: (query = '') => apiRequest(`/admin/users${query}`),
  updateUser: (id, body) =>
    apiRequest(`/admin/users/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  adminStats: () => apiRequest('/admin/stats'),
};
