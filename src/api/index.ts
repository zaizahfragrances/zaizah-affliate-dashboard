import { api } from './client';

export const affiliateApi = {
  getProfile: () => api.get('/affiliates/me').then(r => r.data),
  getStats: () => api.get('/affiliates/me/stats').then(r => r.data),
  getSubAffiliates: () => api.get('/affiliates/me/sub-affiliates').then(r => r.data),
  inviteSubAffiliate: (data: { name: string; email: string; phone?: string; country?: string }) =>
    api.post('/affiliates/me/sub-affiliates/invite', data).then(r => r.data),
  getMonthlySales: () => api.get('/affiliates/me/monthly-sales').then(r => r.data),
  getTiers: () => api.get('/affiliates/tiers').then(r => r.data),
};

export const ordersApi = {
  getMyOrders: (page = 1, limit = 20) => api.get(`/orders/my?page=${page}&limit=${limit}`).then(r => r.data),
};

export const commissionsApi = {
  getMy: (status?: string, page = 1) => api.get(`/commissions/my?page=${page}${status ? `&status=${status}` : ''}`).then(r => r.data),
};

export const payoutsApi = {
  getMy: (page = 1) => api.get(`/payouts/my?page=${page}`).then(r => r.data),
  request: (data: { amount: number; method: string; accountDetail: string }) => api.post('/payouts/request', data).then(r => r.data),
};

export const coinsApi = {
  getBalance: () => api.get('/coins/my/balance').then(r => r.data),
  getHistory: (page = 1) => api.get(`/coins/my/history?page=${page}`).then(r => r.data),
  redeem: (amount: number) => api.post('/coins/my/redeem', { amount }).then(r => r.data),
};

export const campaignsApi = {
  getAll: () => api.get('/campaigns').then(r => r.data),
  getActive: () => api.get('/campaigns?status=ACTIVE').then(r => r.data),
  getMy: () => api.get('/campaigns/my').then(r => r.data),
  getMyLinks: () => api.get('/campaigns/my/links').then(r => r.data),
  join: (id: string) => api.post(`/campaigns/${id}/join`).then(r => r.data),
};

export const marketingApi = {
  getMaterials: () => api.get('/campaigns/marketing-materials').then(r => r.data),
};

export const notificationsApi = {
  getMy: (page = 1) => api.get(`/notifications/my?page=${page}`).then(r => r.data),
  markRead: (id: string) => api.patch(`/notifications/my/${id}/read`).then(r => r.data),
  markAllRead: () => api.patch('/notifications/my/read-all').then(r => r.data),
};

export const profileApi = {
  update: (data: { name?: string; phone?: string }) => api.patch('/auth/profile', data).then(r => r.data),
  changePassword: (data: { currentPassword: string; newPassword: string }) => api.patch('/auth/change-password', data).then(r => r.data),
};

export const supportApi = {
  createTicket: (data: { subject: string; message: string }) => api.post('/support/tickets', data).then(r => r.data),
};

export const reportsApi = {
  getQuickStats: () => api.get('/reports/quick-stats').then(r => r.data),
  getTrends: (days: number) => api.get(`/reports/trends?days=${days}`).then(r => r.data),
  getRawClicks: (page = 1) => api.get(`/reports/clicks?page=${page}`).then(r => r.data),
  getChannelStats: () => api.get('/reports/channel-stats').then(r => r.data),
};

export const publicApi = {
  getRegistrationStatus: () => api.get('/public/registration-status').then(r => r.data as { open: boolean }),
};
