export const API_BASE_URL = import.meta.env.DEV
  ? ""
  : (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");

export function apiUrl(path) {
  if (/^https?:\/\//i.test(path)) return path;
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;

  if (!API_BASE_URL && import.meta.env.PROD) {
    throw new Error("The API URL is not configured. Set VITE_API_BASE_URL to the Render backend URL.");
  }

  return `${API_BASE_URL}${normalizedPath}`;
}

export async function apiFetch(path, options = {}) {
  const response = await fetch(apiUrl(path), {
    credentials: "include",
    ...options,
  });

  const contentType = response.headers.get("content-type") || "";
  const text = await response.text();

  let data = null;
  if (text) {
    if (contentType.includes("application/json")) {
      try {
        data = JSON.parse(text);
      } catch {
        throw new Error("The API returned invalid JSON. Please try again.");
      }
    } else {
      if (response.status === 405) {
        throw new Error("The API request reached Vercel instead of the Render backend. Configure VITE_API_BASE_URL.");
      }
      throw new Error(
        response.status >= 500
          ? "The API server is temporarily unavailable."
          : "The API returned an unexpected response. Please verify the deployment URL.",
      );
    }
  }

  if (!response.ok) {
    if (
      response.status === 401
      && path.startsWith("/api/admin/")
      && !path.endsWith("/admin/login")
    ) {
      window.dispatchEvent(new CustomEvent("hanamkonda-admin-session-expired"));
    }

    throw new Error(data?.error || data?.message || `Request failed (${response.status}).`);
  }

  return data || {};
}
