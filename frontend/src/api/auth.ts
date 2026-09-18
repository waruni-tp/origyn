import { api } from "./client";

export interface RegisterPayload {
  email: string;
  password: string;
  full_name?: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface UserResponse {
  id: number;
  email: string;
  full_name: string | null;
  created_at: string;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
}

export const authApi = {
  register: (payload: RegisterPayload) =>
    api.post<UserResponse>("/auth/register", payload),

  login: (payload: LoginPayload) =>
    api.post<TokenResponse>("/auth/login", payload),

  getCurrentUser: () => api.get<UserResponse>("/auth/me"),
};