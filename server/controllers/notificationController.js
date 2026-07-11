import Notification from "../models/Notification.js";
import StockAlert from "../models/StockAlert.js";
import User from "../models/User.js";
import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";

// @desc  Get user notifications
// @route GET /api/notifications
export const getNotifications = asyncHandler(async (req, res) => {
  const notifications = await Notification.find({ user: req.user._id })
    .sort({ createdAt: -1 })
    .limit(30);

  const unreadCount = await Notification.countDocuments({
    user: req.user._id,
    read: false,
  });

  res.status(200).json({ success: true, notifications, unreadCount });
});

// @desc  Mark all notifications as read
// @route PUT /api/notifications/read-all
export const markAllRead = asyncHandler(async (req, res) => {
  await Notification.updateMany({ user: req.user._id, read: false }, { read: true });
  res.status(200).json({ success: true, message: "All marked as read" });
});

// @desc  Mark single notification as read
// @route PUT /api/notifications/:id/read
export const markRead = asyncHandler(async (req, res) => {
  await Notification.findByIdAndUpdate(req.params.id, { read: true });
  res.status(200).json({ success: true });
});

// @desc  Subscribe to back-in-stock alert
// @route POST /api/notifications/stock/:productId
export const subscribeStock = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const email = req.body.email || req.user?.email;

  if (!email) throw new ApiError(400, "Email is required");

  const existing = await StockAlert.findOne({ product: productId, email });
  if (existing) {
    return res.status(200).json({ success: true, message: "Already subscribed" });
  }

  await StockAlert.create({
    user: req.user?._id,
    product: productId,
    email,
  });

  res.status(201).json({
    success: true,
    message: "You'll be notified when this product is back in stock!",
  });
});

// @desc  Check if user is subscribed to stock alert
// @route GET /api/notifications/stock/:productId/status
export const checkStockSubscription = asyncHandler(async (req, res) => {
  const alert = await StockAlert.findOne({
    product: req.params.productId,
    email: req.user.email,
  });
  res.status(200).json({ success: true, subscribed: !!alert });
});

// ─── Internal helpers called from other controllers ────────────────────────

export const createNotification = async (userId, type, title, message, product = null) => {
  try {
    await Notification.create({
      user: userId,
      type,
      title,
      message,
      product: product?._id || product,
      productSlug: product?.slug,
    });
  } catch (err) {
    console.error("Notification create error:", err.message);
  }
};

// Trigger back-in-stock notifications when a product is restocked
export const triggerStockNotifications = async (product) => {
  try {
    const alerts = await StockAlert.find({
      product: product._id,
      notified: false,
    });

    for (const alert of alerts) {
      if (alert.user) {
        await createNotification(
          alert.user,
          "back_in_stock",
          "Back in Stock!",
          `Great news! "${product.title}" is back in stock. Grab it before it sells out again.`,
          product
        );
      }
      alert.notified = true;
      await alert.save();
    }
  } catch (err) {
    console.error("Stock notification trigger error:", err.message);
  }
};

// Trigger price drop notifications for all wishlist users
export const triggerPriceDropNotifications = async (product, oldPrice, newPrice) => {
  try {
    const usersWithWishlist = await User.find({ wishlist: product._id });
    const drop = Math.round(((oldPrice - newPrice) / oldPrice) * 100);

    for (const user of usersWithWishlist) {
      await createNotification(
        user._id,
        "price_drop",
        "Price Drop on Your Wishlist! 🎉",
        `"${product.title}" just dropped ${drop}% — now only ₹${newPrice}. It's on your wishlist!`,
        product
      );
    }
  } catch (err) {
    console.error("Price drop notification error:", err.message);
  }
};
