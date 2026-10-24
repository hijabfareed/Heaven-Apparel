// ---------------------------------------------------------------------------
// adminService.js
// API calls that need an admin account (the server checks the role again, the
// client-side guard is only for convenience).
// ---------------------------------------------------------------------------
import api from './api.js';

// -> { totalOrders, totalRevenue, totalProducts, totalUsers, ordersByStatus, recentOrders }
export const fetchAdminStats = async () => (await api.get('/admin/stats')).data.data;
