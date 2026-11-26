const API_BASE = import.meta.env.VITE_API_URL || '/api';

export function getToken(): string | null {
  return localStorage.getItem('aayvagam_access');
}

export function setTokens(access: string, refresh?: string) {
  localStorage.setItem('aayvagam_access', access);
  if (refresh) localStorage.setItem('aayvagam_refresh', refresh);
}

export function clearTokens() {
  localStorage.removeItem('aayvagam_access');
  localStorage.removeItem('aayvagam_refresh');
}

export async function apiFetch<T = any>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();
  const isFormData = options.body instanceof FormData;
  const headers: Record<string, string> = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(options.headers as Record<string, string> || {}),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (res.status === 204) {
    return {} as T;
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message =
      data.detail ||
      (typeof data === 'object' ? Object.values(data).flat().join(' ') : '') ||
      `Request failed (${res.status})`;
    throw new Error(message);
  }
  return data as T;
}
