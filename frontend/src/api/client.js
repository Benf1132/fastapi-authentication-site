import { getCsrfToken } from "./csrf";
const API_URL = import.meta.env.VITE_API_URL;

const UNSAFE = new Set(["POST", "PUT", "PATCH", "DELETE"]);
const CSRF_HEADER = "X-CSRF-Token";

async function parseBody(res) {
  const text = await res.text();
  if (!text) return null;
  try { return JSON.parse(text); } catch { return text; }
}

async function doFetch(path, options = {}) {
  const method = (options.method || "GET").toUpperCase();
  const headers = { ...(options.headers || {}) };

  if (options.body && !headers["Content-Type"]) headers["Content-Type"] = "application/json";

  if (UNSAFE.has(method)) {
    const csrf = getCsrfToken();
    if (csrf) headers[CSRF_HEADER] = csrf;
  }

  const res = await fetch(`${API_URL}${path}`, { ...options, method, headers, credentials: "include" });
  const data = await parseBody(res);

  if (!res.ok) {
    const msg = (data && data.detail) || (data && data.message) || `Request failed (${res.status})`;
    const err = new Error(msg);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

export async function apiFetch(path, options = {}) {
  try {
    return await doFetch(path, options);
  } catch (err) {
    const csrf = getCsrfToken();

    if (err.status === 401 && csrf) {
      try {
        await doFetch("/auth/refresh", { method: "POST" });
        return await doFetch(path, options);
      } catch {
        throw err;
      }
    }

    throw err;
  }
}
