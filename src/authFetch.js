import API_URL from './config';

let refreshing;
let rejectedRefresh;
export function clearAuth() {
  for (const key of ['authToken', 'refreshToken', 'user']) localStorage.removeItem(key);
  rejectedRefresh = undefined;
}
export function prepareSignIn() {
  try {
    const id = JSON.parse(localStorage.getItem('user') || '{}').id;
    if (id != null) sessionStorage.setItem('authPreviousUserId', String(id));
  } catch (_) {}
  clearAuth();
}
export function storeSession(data) {
  let previous = sessionStorage.getItem('authPreviousUserId');
  try { previous = previous || JSON.parse(localStorage.getItem('user') || '{}').id; } catch (_) {}
  // Keep a student's saved work on reauthentication, never transfer it to a
  // different account using the same device.
  if (previous != null && String(previous) !== String(data.user.id)) {
    localStorage.clear(); sessionStorage.clear();
  }
  localStorage.setItem('authToken', data.token);
  localStorage.setItem('refreshToken', data.refreshToken);
  localStorage.setItem('user', JSON.stringify(data.user));
  sessionStorage.removeItem('authPreviousUserId');
  rejectedRefresh = undefined;
  window.dispatchEvent(new Event('skolify:signed-in'));
}
function requireSignIn(refreshToken) {
  rejectedRefresh = refreshToken;
  window.dispatchEvent(new Event('skolify:signin-required'));
}
export async function renewSession() {
  if (refreshing) return refreshing;
  const original = localStorage.getItem('refreshToken');
  if (!original || original === rejectedRefresh) { requireSignIn(original); return null; }
  refreshing = (async () => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);
    let response;
    try { response = await fetch(`${API_URL}/api/auth/refresh`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: original }), signal: controller.signal
    }); } finally { clearTimeout(timeout); }
    if ([401, 403, 404].includes(response.status)) {
      // Another tab may have renewed or signed into a different account.
      if (localStorage.getItem('refreshToken') !== original) return localStorage.getItem('authToken');
      requireSignIn(original); return null;
    }
    if (!response.ok) throw new Error('Unable to reconnect right now. Please try again; your session has been kept.');
    const data = await response.json();
    if (!data.success || !data.token) throw new Error('Unable to renew your session right now. Please try again.');
    if (localStorage.getItem('refreshToken') !== original) return localStorage.getItem('authToken');
    localStorage.setItem('authToken', data.token);
    if (data.refreshToken) localStorage.setItem('refreshToken', data.refreshToken);
    rejectedRefresh = undefined;
    return data.token;
  })().finally(() => { refreshing = undefined; });
  return refreshing;
}
function expiresSoon(token) {
  try {
    const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    return payload.exp * 1000 < Date.now() + 60000;
  } catch { return false; }
}
function assertSameAccount(before, after) {
  const user = token => {
    try { return JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).userId; }
    catch { return undefined; }
  };
  if (user(before) && user(after) && user(before) !== user(after)) {
    throw new Error('The signed-in account changed. Refresh this page before continuing.');
  }
}
export default async function authFetch(input, options = {}) {
  const url = new URL(input, window.location.origin);
  const headers = new Headers(options.headers);
  const protectedRequest = url.origin === new URL(API_URL).origin &&
    headers.has('Authorization') && !/\/api\/auth\/(signin|google|create-account|refresh|logout)$/.test(url.pathname);
  if (!protectedRequest) return fetch(input, options);
  let token = localStorage.getItem('authToken');
  const initialToken = token;
  assertSameAccount(headers.get('Authorization')?.replace(/^Bearer /i, ''), token);
  if (token && expiresSoon(token) && localStorage.getItem('refreshToken')) token = await renewSession();
  assertSameAccount(initialToken, token);
  if (token) headers.set('Authorization', `Bearer ${token}`);
  else headers.delete('Authorization');
  const response = await fetch(input, { ...options, headers });
  if (response.status !== 401 || options.signal?.aborted) return response;
  // Retry only an authentication rejection (the protected operation has not run).
  // A stale closure must never overwrite a token already renewed by another call.
  const latest = localStorage.getItem('authToken');
  const renewed = latest && latest !== token ? latest : await renewSession();
  if (!renewed) return response;
  assertSameAccount(initialToken, renewed);
  headers.set('Authorization', `Bearer ${renewed}`);
  return fetch(input, { ...options, headers });
}
export function signOut() {
  const refreshToken = localStorage.getItem('refreshToken');
  clearAuth();
  if (refreshToken) fetch(`${API_URL}/api/auth/logout`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken }), keepalive: true
  }).catch(() => {});
}
export function signInDestination() {
  const path = sessionStorage.getItem('authReturnTo');
  sessionStorage.removeItem('authReturnTo');
  return path && path.startsWith('/') && !path.startsWith('//') && path !== '/' ? path : '/dashboard';
}
