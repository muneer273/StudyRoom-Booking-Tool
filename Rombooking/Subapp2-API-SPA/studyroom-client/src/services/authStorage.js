// Keeps the login (token, expiry and user) in localStorage so it survives a page refresh.
const STORAGE_KEY = 'studyroom.auth';

export function loadAuth() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const auth = JSON.parse(raw);
    // Drop tokens that have expired, so the user is not shown as logged in
    if (!auth?.token || new Date(auth.expiresAt) <= new Date()) {
      localStorage.removeItem(STORAGE_KEY);
      return null;
    }
    return auth;
  } catch {
    return null;
  }
}

export function saveAuth(auth) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(auth));
  } catch {
    // Storage can be full or blocked; the user just stays logged in for this tab
  }
}

export function clearAuth() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}

export function getToken() {
  return loadAuth()?.token ?? null;
}
