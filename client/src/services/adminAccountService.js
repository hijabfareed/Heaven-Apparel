// ---------------------------------------------------------------------------
// adminAccountService.js
// Admin account management: list, create and remove admins. These endpoints
// only work for a SUPER admin (the server checks it).
// ---------------------------------------------------------------------------
import api from './api.js';

export const fetchAdmins = async () => (await api.get('/admin/admins')).data.data.admins;

// payload: { name, email, password }
export const createAdminAccount = async (payload) => (await api.post('/admin/admins', payload)).data.data.admin;

export const removeAdminAccess = async (id) => (await api.delete(`/admin/admins/${id}`)).data;

// Super admin sets a temporary password for another admin (their sessions are signed out)
export const resetAdminPassword = async (id, password) =>
  (await api.post(`/admin/admins/${id}/reset-password`, { password })).data;
