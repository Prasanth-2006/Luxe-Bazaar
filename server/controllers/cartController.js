import Cart from "../models/Cart.js";
import Product from "../models/Product.js";
import Coupon from "../models/Coupon.js";
import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";

const getOrCreateCart = async (userId) => {
  let cart = await Cart.findOne({ user: userId });
  if (!cart) cart = await Cart.create({ user: userId, items: [] });
  return cart;
};

// @desc Get logged-in user's cart
// @route GET /api/cart
export const getCart = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id }).populate(
    "items.product",
    "title images price discountPrice stock slug"
  );
  res.status(200).json({ success: true, cart: cart || { items: [] } });
});

// @desc Add item to cart
// @route POST /api/cart
export const addToCart = asyncHandler(async (req, res) => {
  const { productId, quantity = 1, size = "", color = "" } = req.body;

  const product = await Product.findById(productId);
  if (!product) throw new ApiError(404, "Product not found");
  if (product.stock < quantity) throw new ApiError(400, "Insufficient stock");

  const cart = await getOrCreateCart(req.user._id);
  const price = product.discountPrice || product.price;

  const existingItem = cart.items.find(
    (item) =>
      item.product.toString() === productId &&
      item.size === size &&
      item.color === color
  );

  if (existingItem) {
    existingItem.quantity += Number(quantity);
  } else {
    cart.items.push({ product: productId, quantity, size, color, priceAtAdd: price });
  }

  await cart.save();
  await cart.populate("items.product", "title images price discountPrice stock slug");

  res.status(200).json({ success: true, message: "Added to bag", cart });
});

// @desc Update cart item quantity
// @route PUT /api/cart/:itemId
export const updateCartItem = asyncHandler(async (req, res) => {
  const { quantity } = req.body;
  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) throw new ApiError(404, "Cart not found");

  const item = cart.items.id(req.params.itemId);
  if (!item) throw new ApiError(404, "Item not found in cart");

  if (quantity <= 0) {
    item.deleteOne();
  } else {
    item.quantity = quantity;
  }

  await cart.save();
  await cart.populate("items.product", "title images price discountPrice stock slug");
  res.status(200).json({ success: true, cart });
});

// @desc Remove item from cart
// @route DELETE /api/cart/:itemId
export const removeFromCart = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) throw new ApiError(404, "Cart not found");

  cart.items = cart.items.filter((i) => i._id.toString() !== req.params.itemId);
  await cart.save();
  await cart.populate("items.product", "title images price discountPrice stock slug");

  res.status(200).json({ success: true, message: "Item removed", cart });
});

// @desc Apply coupon
// @route POST /api/cart/coupon
export const applyCoupon = asyncHandler(async (req, res) => {
  const { code } = req.body;
  const coupon = await Coupon.findOne({ code: code.toUpperCase(), isActive: true });

  if (!coupon || coupon.expiresAt < new Date()) {
    throw new ApiError(400, "Invalid or expired coupon");
  }

  const cart = await Cart.findOne({ user: req.user._id }).populate("items.product");
  const subtotal = cart.items.reduce(
    (sum, item) => sum + item.priceAtAdd * item.quantity,
    0
  );

  if (subtotal < coupon.minOrderAmount) {
    throw new ApiError(400, `Minimum order amount of ₹${coupon.minOrderAmount} required`);
  }

  let discount =
    coupon.discountType === "percentage"
      ? (subtotal * coupon.discountValue) / 100
      : coupon.discountValue;

  if (coupon.maxDiscount && discount > coupon.maxDiscount) {
    discount = coupon.maxDiscount;
  }

  cart.couponCode = coupon.code;
  cart.couponDiscount = discount;
  await cart.save();

  res.status(200).json({ success: true, message: "Coupon applied", discount, cart });
});

// @desc Clear cart (used after order placed)
// @route DELETE /api/cart
export const clearCart = asyncHandler(async (req, res) => {
  await Cart.findOneAndUpdate(
    { user: req.user._id },
    { items: [], couponCode: "", couponDiscount: 0 }
  );
  res.status(200).json({ success: true, message: "Cart cleared" });
});
