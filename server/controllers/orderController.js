import Order from "../models/Order.js";
import Cart from "../models/Cart.js";
import Product from "../models/Product.js";
import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import { awardCoins, deductCoins, COINS_PER_RUPEE } from "./coinController.js";
import { createNotification, triggerStockNotifications } from "./notificationController.js";

const SHIPPING_FEE = 99;
const TAX_RATE = 0.05;

// @desc Create order from cart (checkout)
// @route POST /api/orders
export const createOrder = asyncHandler(async (req, res) => {
  const { shippingAddress, paymentMethod } = req.body;

  if (!shippingAddress || !shippingAddress.line1) {
    throw new ApiError(400, "Shipping address is required");
  }

  const cart = await Cart.findOne({ user: req.user._id }).populate("items.product");
  if (!cart || cart.items.length === 0) throw new ApiError(400, "Your bag is empty");

  const items = cart.items.map((item) => ({
    product: item.product._id,
    title: item.product.title,
    image: item.product.images[0],
    price: item.priceAtAdd,
    quantity: item.quantity,
    size: item.size,
    color: item.color,
  }));

  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const shippingFee = subtotal > 1999 ? 0 : SHIPPING_FEE;
  const tax = Math.round(subtotal * TAX_RATE);
  const discount = cart.couponDiscount || 0;
  const totalAmount = Math.round(subtotal + shippingFee + tax - discount);

  const order = await Order.create({
    user: req.user._id,
    items,
    shippingAddress,
    paymentMethod: paymentMethod || "COD",
    paymentStatus: paymentMethod === "COD" ? "pending" : "paid",
    subtotal,
    shippingFee,
    tax,
    discount,
    totalAmount,
    couponCode: cart.couponCode,
    statusHistory: [{ status: "pending", note: "Order placed" }],
  });

  // Update stock and sold count; trigger back-in-stock if somehow restocked
  for (const item of items) {
    const updatedProduct = await Product.findByIdAndUpdate(
      item.product,
      { $inc: { stock: -item.quantity, soldCount: item.quantity } },
      { new: true }
    );
    // If product was previously out of stock and now restocked (edge case)
    if (updatedProduct && updatedProduct.stock > 0) {
      await triggerStockNotifications(updatedProduct);
    }
  }

  // Award Luxe Coins: 1 coin per ₹10 spent
  const coinsEarned = Math.floor(totalAmount * COINS_PER_RUPEE);
  if (coinsEarned > 0) {
    await awardCoins(
      req.user._id,
      coinsEarned,
      `Order #${order._id.toString().slice(-6)} placed`
    );
    await createNotification(
      req.user._id,
      "coins_earned",
      `+${coinsEarned} Luxe Coins Earned! 🪙`,
      `You earned ${coinsEarned} Luxe Coins for your order. Keep shopping to earn more!`
    );
  }

  // Deduct redeemed coins if any
  if (req.body.coinsRedeemed > 0) {
    await deductCoins(
      req.user._id,
      req.body.coinsRedeemed,
      `Redeemed on Order #${order._id.toString().slice(-6)}`
    );
  }

  cart.items = [];
  cart.couponCode = "";
  cart.couponDiscount = 0;
  await cart.save();

  res.status(201).json({ success: true, message: "Order placed successfully", order });
});

// @desc Get logged-in user's orders
// @route GET /api/orders/my
export const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.status(200).json({ success: true, orders });
});

// @desc Get single order
// @route GET /api/orders/:id
export const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate("user", "name email");
  if (!order) throw new ApiError(404, "Order not found");

  if (
    req.user.role === "customer" &&
    order.user._id.toString() !== req.user._id.toString()
  ) {
    throw new ApiError(403, "Not authorized to view this order");
  }

  res.status(200).json({ success: true, order });
});

// @desc Cancel order
// @route PUT /api/orders/:id/cancel
export const cancelOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) throw new ApiError(404, "Order not found");

  if (order.user.toString() !== req.user._id.toString()) {
    throw new ApiError(403, "Not authorized");
  }

  if (["shipped", "delivered"].includes(order.status)) {
    throw new ApiError(400, "Order cannot be cancelled at this stage");
  }

  order.status = "cancelled";
  order.cancelledAt = new Date();
  order.statusHistory.push({ status: "cancelled", note: "Cancelled by customer" });
  await order.save();

  res.status(200).json({ success: true, message: "Order cancelled", order });
});

// @desc Get all orders (admin/seller)
// @route GET /api/orders
export const getAllOrders = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 20 } = req.query;
  const query = {};
  if (status) query.status = status;

  const skip = (Number(page) - 1) * Number(limit);
  const [orders, total] = await Promise.all([
    Order.find(query)
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit)),
    Order.countDocuments(query),
  ]);

  res.status(200).json({ success: true, orders, total, page: Number(page), pages: Math.ceil(total / limit) });
});

// @desc Update order status (admin/seller)
// @route PUT /api/orders/:id/status
export const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status, trackingNumber, note } = req.body;
  const order = await Order.findById(req.params.id);
  if (!order) throw new ApiError(404, "Order not found");

  order.status = status;
  if (trackingNumber) order.trackingNumber = trackingNumber;
  if (status === "delivered") order.deliveredAt = new Date();
  order.statusHistory.push({ status, note: note || `Status updated to ${status}` });

  await order.save();
  res.status(200).json({ success: true, message: "Order status updated", order });
});
