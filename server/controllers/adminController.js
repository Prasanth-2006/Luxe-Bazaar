import Order from "../models/Order.js";
import Product from "../models/Product.js";
import User from "../models/User.js";

import asyncHandler from "../utils/asyncHandler.js";

// @desc Admin dashboard stats
// @route GET /api/admin/stats
export const getAdminStats = asyncHandler(async (req, res) => {
  const [totalUsers, totalProducts, totalOrders, revenueAgg, ordersByStatus] =
    await Promise.all([
      User.countDocuments({ role: "customer" }),
      Product.countDocuments(),
      Order.countDocuments(),
      Order.aggregate([
        { $match: { paymentStatus: "paid" } },
        { $group: { _id: null, total: { $sum: "$totalAmount" } } },
      ]),
      Order.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
    ]);

  const last7Days = await Order.aggregate([
    {
      $match: {
        createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
      },
    },
    {
      $group: {
        _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
        revenue: { $sum: "$totalAmount" },
        orders: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  res.status(200).json({
    success: true,
    stats: {
      totalUsers,
      totalProducts,
      totalOrders,
      totalRevenue: revenueAgg[0]?.total || 0,
      ordersByStatus,
      last7Days,
    },
  });
});

// @desc Seller dashboard stats
// @route GET /api/admin/seller-stats
export const getSellerStats = asyncHandler(async (req, res) => {
  const sellerId = req.user._id;
  const products = await Product.find({ seller: sellerId });
  const productIds = products.map((p) => p._id);

  const orders = await Order.find({ "items.product": { $in: productIds } });

  const totalRevenue = orders.reduce((sum, order) => {
    const sellerItems = order.items.filter((i) =>
      productIds.some((id) => id.toString() === i.product.toString())
    );
    return sum + sellerItems.reduce((s, i) => s + i.price * i.quantity, 0);
  }, 0);

  res.status(200).json({
    success: true,
    stats: {
      totalProducts: products.length,
      totalOrders: orders.length,
      totalRevenue,
    },
  });
});

// @desc Get all users (admin)
// @route GET /api/admin/users
export const getAllUsers = asyncHandler(async (req, res) => {
  const users = await User.find().sort({ createdAt: -1 });
  res.status(200).json({ success: true, users });
});

// @desc Toggle block user (admin)
// @route PUT /api/admin/users/:id/block
export const toggleBlockUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  user.isBlocked = !user.isBlocked;
  await user.save();
  res.status(200).json({
    success: true,
    message: user.isBlocked ? "User blocked" : "User unblocked",
  });
});
