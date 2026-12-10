
const API_BASE_URL = "http://127.0.0.1:8000";

interface ApiError {
  detail: string | { msg: string }[];
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = localStorage.getItem("access_token");

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  if (!response.ok) {
    const errorData: ApiError = await response
      .json()
      .catch(() => ({ detail: "An error occurred" }));

    const message = Array.isArray(errorData.detail)
      ? errorData.detail.map((e) => e.msg).join(", ")
      : errorData.detail;

    throw new Error(message || "An error occurred");
  }

  return response.json();
}

export const api = {
  get: <T>(endpoint: string) =>
    request<T>(endpoint, { method: "GET" }),

  post: <T>(endpoint: string, body: unknown) =>
    request<T>(endpoint, {
      method: "POST",
      body: JSON.stringify(body),
    }),

  patch: <T>(endpoint: string, body: unknown) =>
    request<T>(endpoint, {
      method: "PATCH",
      body: JSON.stringify(body),
    }),
};
