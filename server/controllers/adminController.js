// ---------------------------------------------------------------------------
// adminController.js
//   GET /api/admin/stats -> dashboard numbers: orders, revenue, products,
//                           customers and the 5 most recent orders.
// (Admin product / order / category management arrives on Days 18 to 20.)
// ---------------------------------------------------------------------------
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import User from '../models/User.js';
import { asyncHandler, sendSuccess } from '../utils/apiResponse.js';

export const getStats = asyncHandler(async (req, res) => {
  const [totalOrders, totalProducts, totalUsers, revenueAgg, recentOrders, byStatus] = await Promise.all([
    Order.countDocuments(),
    Product.countDocuments(),
    User.countDocuments({ role: 'user' }),
    // Aggregation: sum the total of every order that was not cancelled
    Order.aggregate([{ $group: { _id: null, revenue: { $sum: '$total' } } }]),
    Order.find().sort({ createdAt: -1 }).limit(5).populate('user', 'name email'),
    Order.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
  ]);

  sendSuccess(res, {
    totalOrders,
    totalRevenue: revenueAgg[0]?.revenue || 0,
    totalProducts,
    totalUsers,
    ordersByStatus: Object.fromEntries(byStatus.map((s) => [s._id, s.count])),
    recentOrders,
  });
});
