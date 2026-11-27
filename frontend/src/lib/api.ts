export const login = async (email: string, password: string) => {
  // Demo credentials – works when no backend is reachable
  const demoUsers: Record<string, string> = {
    admin: "Admin@123",
    student_demo: "Student@123",
    teacher_demo: "Teacher@123",
    tech_demo: "Tech@123",
  };

  if (demoUsers[email] && demoUsers[email] === password) {
    // token is irrelevant for the demo; the UI only cares that we got a user
    return { token: "demo-token", role: email.split('_')[0] };
  }

  // Real backend call (only when VITE_API_URL is defined)
  const base = import.meta.env.VITE_API_URL ?? "";
  const resp = await fetch(`${base}/login/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  if (!resp.ok) throw new Error("Login failed");
  return resp.json(); // → { access, refresh, user }
};

// Generic fetch wrapper (adds auth header when a token exists)
export const apiFetch = async <T = any>(
  endpoint: string,
  init?: RequestInit
): Promise<T> => {
  const token = getToken?.();
  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(init?.headers ?? {}),
  };

  const resp = await fetch(`${import.meta.env.VITE_API_URL ?? ""}${endpoint}`, {
    ...init,
    headers,
  });

  if (!resp.ok) {
    const err = new Error(`Request failed (${resp.status})`);
    try {
      (err as any).data = await resp.json();
    } catch {}
    throw err;
  }
  return resp.json();
};

// Simple token storage helpers – using localStorage
export const setTokens = (access: string, refresh: string) => {
  localStorage.setItem("aayvagam_access", access);
  localStorage.setItem("aayvagam_refresh", refresh);
};

export const getToken = (): string | null =>
  localStorage.getItem("aayvagam_access");

export const clearTokens = () => {
  localStorage.removeItem("aayvagam_access");
  localStorage.removeItem("aayvagam_refresh");
};