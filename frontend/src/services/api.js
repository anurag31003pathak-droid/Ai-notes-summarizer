import { browserDemoApi } from './browserDemoService';

const API_BASE = import.meta.env.VITE_API_URL || '/api';
const FORCE_STATIC_DEMO = import.meta.env.VITE_STATIC_DEMO === 'true';

const getAuthToken = () => localStorage.getItem('ains_token');

const request = async (endpoint, options = {}, fallbackFn) => {
  if (FORCE_STATIC_DEMO && fallbackFn) {
    return fallbackFn();
  }

  const token = getAuthToken();
  const isFormData = options.body instanceof FormData;

  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  let response;
  try {
    response = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers,
    });
  } catch (networkErr) {
    if (fallbackFn) return fallbackFn();
    throw networkErr;
  }

  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('application/json') && response.status === 404 && fallbackFn) {
    return fallbackFn();
  }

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
  health: () => request('/health', {}, () => browserDemoApi.health()),

  register: (payload) =>
    request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }, () =>
      browserDemoApi.register(payload)
    ),
  login: (payload) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }, () =>
      browserDemoApi.login(payload)
    ),
  demoLogin: () => request('/auth/demo', { method: 'POST' }, () => browserDemoApi.demoLogin()),
  getProfile: () => request('/auth/profile', {}, () => browserDemoApi.getProfile()),
  updateProfile: (payload) =>
    request('/auth/profile', { method: 'PUT', body: JSON.stringify(payload) }, () =>
      browserDemoApi.updateProfile(payload)
    ),

  uploadNoteFile: (formData) =>
    request('/notes/upload', { method: 'POST', body: formData }, () =>
      browserDemoApi.uploadNoteFile(formData)
    ),
  createTextNote: (payload) =>
    request('/notes/upload', { method: 'POST', body: JSON.stringify(payload) }, () =>
      browserDemoApi.createTextNote(payload)
    ),
  getNotes: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/notes${qs ? `?${qs}` : ''}`, {}, () => browserDemoApi.getNotes(params));
  },
  getNote: (id) => request(`/notes/${id}`, {}, () => browserDemoApi.getNote(id)),
  updateNote: (id, payload) =>
    request(`/notes/${id}`, { method: 'PUT', body: JSON.stringify(payload) }, () =>
      browserDemoApi.updateNote(id, payload)
    ),
  deleteNote: (id) =>
    request(`/notes/${id}`, { method: 'DELETE' }, () => browserDemoApi.deleteNote(id)),

  summarize: (payload) =>
    request('/ai/summarize', { method: 'POST', body: JSON.stringify(payload) }, () =>
      browserDemoApi.summarize(payload)
    ),
  extractKeyPoints: (payload) =>
    request('/ai/keypoints', { method: 'POST', body: JSON.stringify(payload) }, () =>
      browserDemoApi.extractKeyPoints(payload)
    ),
  extractKeywords: (payload) =>
    request('/ai/keywords', { method: 'POST', body: JSON.stringify(payload) }, () =>
      browserDemoApi.extractKeywords(payload)
    ),
  simplifyNotes: (payload) =>
    request('/ai/simplify', { method: 'POST', body: JSON.stringify(payload) }, () =>
      browserDemoApi.simplifyNotes(payload)
    ),
  generateFlashcards: (payload) =>
    request('/ai/flashcards', { method: 'POST', body: JSON.stringify(payload) }, () =>
      browserDemoApi.generateFlashcards(payload)
    ),
  listFlashcards: () => request('/ai/flashcards', {}, () => browserDemoApi.listFlashcards()),
  updateFlashcardDeck: (id, payload) =>
    request(`/ai/flashcards/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }, () =>
      browserDemoApi.updateFlashcardDeck(id, payload)
    ),
  deleteFlashcardDeck: (id) =>
    request(`/ai/flashcards/${id}`, { method: 'DELETE' }, () =>
      browserDemoApi.deleteFlashcardDeck(id)
    ),
  generateQuiz: (payload) =>
    request('/ai/quiz', { method: 'POST', body: JSON.stringify(payload) }, () =>
      browserDemoApi.generateQuiz(payload)
    ),
  listQuizzes: () => request('/ai/quizzes', {}, () => browserDemoApi.listQuizzes()),
  deleteQuiz: (id) =>
    request(`/ai/quizzes/${id}`, { method: 'DELETE' }, () => browserDemoApi.deleteQuiz(id)),
  askAssistant: (payload) =>
    request('/ai/ask', { method: 'POST', body: JSON.stringify(payload) }, () =>
      browserDemoApi.askAssistant(payload)
    ),

  getSummaries: () => request('/summaries', {}, () => browserDemoApi.getSummaries()),
  getSummary: (id) => request(`/summaries/${id}`, {}, () => browserDemoApi.getSummary(id)),
  updateSummary: (id, payload) =>
    request(`/summaries/${id}`, { method: 'PUT', body: JSON.stringify(payload) }, () =>
      browserDemoApi.updateSummary(id, payload)
    ),
  deleteSummary: (id) =>
    request(`/summaries/${id}`, { method: 'DELETE' }, () => browserDemoApi.deleteSummary(id)),
  getSharedSummary: (token) =>
    request(`/summaries/shared/${token}`, {}, () => browserDemoApi.getSharedSummary(token)),
};
