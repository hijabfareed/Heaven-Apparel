// ---------------------------------------------------------------------------
// adminCustomerService.js
// Customer list for the admin panel. The server checks the admin role again.
// ---------------------------------------------------------------------------
import api from './api.js';

// -> [{ _id, name, email, joinedAt, orderCount, totalSpent, lastOrderAt }]
export const fetchCustomers = async () => (await api.get('/admin/customers')).data.data.customers;
