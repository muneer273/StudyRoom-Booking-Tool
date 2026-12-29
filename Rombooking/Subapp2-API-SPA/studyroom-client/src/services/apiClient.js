// All HTTP requests go through this module. Components and pages never call fetch() directly:
// they use the feature services (sessionService, roomService, ...), which use this client.
import { getToken } from './authStorage.js';

const API_URL = (import.meta.env.VITE_API_URL ?? 'http://localhost:5090').replace(/\/$/, '');

let onUnauthorized = null;

/** Lets AuthContext log the user out when the API rejects an expired token. */
export function setUnauthorizedHandler(handler) {
  onUnauthorized = handler;
}

/** Error thrown for every failed request. fieldErrors maps form fields to messages. */
export class ApiError extends Error {
  constructor(status, message, fieldErrors = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

const DEFAULT_MESSAGES = {
  400: 'Some of the information is not valid.',
  401: 'Log in to continue.',
  403: 'You do not have access to this.',
  404: 'This item does not exist.',
  409: 'This cannot be done right now.',
};

// "StartTime" or "$.startTime" from the server becomes "startTime" to match the form fields
function toFieldName(key) {
  const clean = key.replace(/^\$\./, '');
  return clean ? clean.charAt(0).toLowerCase() + clean.slice(1) : '';
}

/** Turns an ASP.NET ProblemDetails / ValidationProblemDetails body into an ApiError. */
async function toApiError(response) {
  let body = null;
  try {
    body = await response.json();
  } catch {
    // The response had no JSON body
  }

  const fieldErrors = {};
  const generalErrors = [];
  if (body?.errors) {
    for (const [key, messages] of Object.entries(body.errors)) {
      const field = toFieldName(key);
      if (field) fieldErrors[field] = messages[0];
      else generalErrors.push(...messages);
    }
  }

  const message = body?.detail
    ?? generalErrors[0]
    ?? DEFAULT_MESSAGES[response.status]
    ?? 'Something went wrong. Try again in a moment.';
  return new ApiError(response.status, message, fieldErrors);
}

async function request(path, { method = 'GET', body, query } = {}) {
  const url = new URL(API_URL + path);
  if (query) {
    for (const [key, value] of Object.entries(query)) {
      // Skip empty filters so the URL only contains what the user chose
      if (value !== undefined && value !== null && value !== '' && value !== false) {
        url.searchParams.set(key, String(value));
      }
    }
  }

  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(url, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, 'Cannot reach the server. Check that the API is running and try again.');
  }

  if (response.status === 401 && token && onUnauthorized) {
    onUnauthorized(); // the token has expired or is invalid
  }

  if (!response.ok) {
    throw await toApiError(response);
  }

  if (response.status === 204) return null;
  const text = await response.text();
  return text ? JSON.parse(text) : null;
}

export const api = {
  get: (path, query) => request(path, { query }),
  post: (path, body) => request(path, { method: 'POST', body }),
  put: (path, body) => request(path, { method: 'PUT', body }),
  delete: (path) => request(path, { method: 'DELETE' }),
};
