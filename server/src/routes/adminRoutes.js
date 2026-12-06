import { Router } from 'express';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import User from '../models/User.js';
import { protect, adminOnly } from '../middleware/authMiddleware.js';
const router = Router(); router.use(protect, adminOnly);
router.get('/stats', async (_req, res) => {
  const [products, orders, customers, revenue, recentOrders] = await Promise.all([
    Product.countDocuments({ active: true }), Order.countDocuments(), User.countDocuments({ role: 'customer' }),
    Order.aggregate([{ $match: { paymentStatus: 'Paid' } }, { $group: { _id: null, total: { $sum: '$total' } } }]),
    Order.find().populate('user', 'name').sort({ createdAt: -1 }).limit(6)
  ]);
  res.json({ stats: { products, orders, customers, revenue: revenue[0]?.total || 0 }, recentOrders });
});
export default router;
