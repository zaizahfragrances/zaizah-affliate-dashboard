import { api, clearAuth } from './client';

export interface LoginPayload { email: string; password: string; }
export interface RegisterPayload {
  email: string; password: string; name: string; phone?: string; country?: string;
  referralCode?: string; motivation?: string; companyName?: string; websiteUrl?: string;
  payoutMethod?: string; accountDetail?: string; additionalDetails?: Record<string, unknown>;
}

export const authApi = {
  login: (data: LoginPayload) => api.post('/auth/login', data).then(r => r.data),
  register: (data: RegisterPayload) => api.post('/auth/register', data).then(r => r.data),
  me: () => api.get('/auth/me').then(r => r.data),
  logout: (refreshToken: string) => api.post('/auth/logout', { refreshToken }),
  requestMagicLink: (email: string) => api.post('/auth/magic-link', { email }).then(r => r.data),
  verifyMagicLink: (token: string) => api.post('/auth/magic-link/verify', { token }).then(r => r.data),
  requestPasswordReset: (email: string) => api.post('/auth/password-reset', { email }).then(r => r.data),
  resetPassword: (token: string, newPassword: string) =>
    api.post('/auth/password-reset/confirm', { token, newPassword }).then(r => r.data),
};
