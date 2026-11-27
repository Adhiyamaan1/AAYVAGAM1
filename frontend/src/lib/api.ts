export const login = async (email: string, password: string) => {
  // Demo credentials – works when no backend is reachable
  const demoUsers: Record<string, string> = {
    admin: "Admin@123",
    student_demo: "Student@123",
    teacher_demo: "Teacher@123",
    tech_demo: "Tech@123",
  };

  if (demoUsers[email] && demoUsers[email] === password) {
    return { token: "demo-token", role: email.split('_')[0] };
  }

  // Real backend call (if VITE_API_URL is set)
  const base = import.meta.env.VITE_API_URL ?? "";
  const resp = await fetch(${base}/login/, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  if (!resp.ok) throw new Error("Login failed");
  return resp.json();
};
