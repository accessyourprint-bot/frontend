// Shared API client for the PrintLab app.
// In dev (npm run dev), vite.config.ts proxies /api/* to http://127.0.0.1:8000
// In production (served by the FastAPI backend itself), /api/* is same-origin.

const API_BASE = "/api/v1";
const TOKEN_KEY = "pl_token";

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string | null) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

// Backend requires phone as +<countrycode><number> with no spaces/dashes.
export function normalizePhone(raw: string): string {
  let p = raw.replace(/[\s\-()]/g, "");
  if (!p.startsWith("+")) {
    p = p.length === 10 ? "+91" + p : "+" + p;
  }
  return p;
}

async function request(path: string, method: string = "GET", body?: any) {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  const token = getToken();
  if (token) headers["Authorization"] = "Bearer " + token;

  const res = await fetch(API_BASE + path, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  let data: any = null;
  try {
    data = await res.json();
  } catch {
    // no JSON body (e.g. 204)
  }

  if (!res.ok) {
    const detail = data && (data.detail || data.message);
    const msg =
      typeof detail === "string"
        ? detail
        : Array.isArray(detail) && detail[0]?.msg
        ? detail[0].msg
        : `Request failed (${res.status})`;
    throw new Error(msg);
  }
  return data;
}

// Multipart upload helper (for file uploads — no Content-Type header, browser sets boundary)
async function upload(path: string, formData: FormData) {
  const headers: Record<string, string> = {};
  const token = getToken();
  if (token) headers["Authorization"] = "Bearer " + token;

  const res = await fetch(API_BASE + path, {
    method: "POST",
    headers,
    body: formData,
  });
  let data: any = null;
  try {
    data = await res.json();
  } catch {}
  if (!res.ok) {
    const detail = data && (data.detail || data.message);
    throw new Error(typeof detail === "string" ? detail : `Upload failed (${res.status})`);
  }
  return data;
}

export const api = {
  getToken,
  setToken,
  normalizePhone,

  // --- Auth ---
  sendOtp: (phone: string) => request("/auth/otp/send", "POST", { phone }),
  loginWithOtp: (phone: string, otp: string) =>
    request("/auth/login", "POST", { phone, otp }),
  register: (body: { phone: string; password: string; full_name?: string; email?: string }) =>
    request("/auth/register", "POST", body),
  getMe: () => request("/auth/me"),
  logout: () => request("/auth/logout", "POST").catch(() => {}),

  // --- Orders (wired in a later step) ---
  getOrders: () => request("/orders"),
  getOrder: (id: string) => request(`/orders/${id}`),
  calculatePrice: (body: any) => request("/orders/calculate-price", "POST", body),

  // --- Files ---
  uploadFile: (formData: FormData) => upload("/files/upload", formData),

  // --- Payments ---
  createPayment: (body: any) => request("/payments/create", "POST", body),
  verifyPayment: (body: any) => request("/payments/verify", "POST", body),
};
