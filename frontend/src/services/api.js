const API_BASE = import.meta.env.VITE_API_URL || '/api';

const getAuthToken = () => localStorage.getItem('ains_token');

const request = async (endpoint, options = {}) => {
  const token = getAuthToken();
  const isFormData = options.body instanceof FormData;

  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await response.json() : await response.text();

  if (!response.ok) {
    const message =
      (typeof data === 'object' && data?.message) ||
      `Request failed with status ${response.status}`;
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }

  return data;
};

export const api = {
  // System health
  health: () => request('/health'),

  // Auth
  register: (payload) => request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) => request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  demoLogin: () => request('/auth/demo', { method: 'POST' }),
  getProfile: () => request('/auth/profile'),
  updateProfile: (payload) => request('/auth/profile', { method: 'PUT', body: JSON.stringify(payload) }),

  // Notes
  uploadNoteFile: (formData) => request('/notes/upload', { method: 'POST', body: formData }),
  createTextNote: (payload) => request('/notes/upload', { method: 'POST', body: JSON.stringify(payload) }),
  getNotes: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/notes${qs ? `?${qs}` : ''}`);
  },
  getNote: (id) => request(`/notes/${id}`),
  updateNote: (id, payload) => request(`/notes/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteNote: (id) => request(`/notes/${id}`, { method: 'DELETE' }),

  // AI Tools
  summarize: (payload) => request('/ai/summarize', { method: 'POST', body: JSON.stringify(payload) }),
  extractKeyPoints: (payload) => request('/ai/keypoints', { method: 'POST', body: JSON.stringify(payload) }),
  extractKeywords: (payload) => request('/ai/keywords', { method: 'POST', body: JSON.stringify(payload) }),
  simplifyNotes: (payload) => request('/ai/simplify', { method: 'POST', body: JSON.stringify(payload) }),
  generateFlashcards: (payload) => request('/ai/flashcards', { method: 'POST', body: JSON.stringify(payload) }),
  listFlashcards: () => request('/ai/flashcards'),
  updateFlashcardDeck: (id, payload) =>
    request(`/ai/flashcards/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteFlashcardDeck: (id) => request(`/ai/flashcards/${id}`, { method: 'DELETE' }),
  generateQuiz: (payload) => request('/ai/quiz', { method: 'POST', body: JSON.stringify(payload) }),
  listQuizzes: () => request('/ai/quizzes'),
  deleteQuiz: (id) => request(`/ai/quizzes/${id}`, { method: 'DELETE' }),
  askAssistant: (payload) => request('/ai/ask', { method: 'POST', body: JSON.stringify(payload) }),

  // Summaries
  getSummaries: () => request('/summaries'),
  getSummary: (id) => request(`/summaries/${id}`),
  updateSummary: (id, payload) => request(`/summaries/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteSummary: (id) => request(`/summaries/${id}`, { method: 'DELETE' }),
  getSharedSummary: (token) => request(`/summaries/shared/${token}`),
};
