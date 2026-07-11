import Product from "../models/Product.js";
import Category from "../models/Category.js";
import Brand from "../models/Brand.js";
import mongoose from "mongoose";
import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import { triggerPriceDropNotifications, triggerStockNotifications } from "./notificationController.js";

const resolveRefId = async (Model, value) => {
  if (!value) return null;
  if (mongoose.Types.ObjectId.isValid(value)) return value;
  const doc = await Model.findOne({ slug: value });
  return doc ? doc._id : null;
};

// @desc    Get all products with filter, sort, search, pagination
// @route   GET /api/products
export const getProducts = asyncHandler(async (req, res) => {
  const {
    keyword,
    category,
    brand,
    minPrice,
    maxPrice,
    rating,
    sort,
    page = 1,
    limit = 12,
  } = req.query;

  const query = { isActive: true };

  if (keyword) {
    query.$text = { $search: keyword };
  }
  if (category) {
    const categoryId = await resolveRefId(Category, category);
    if (categoryId) query.category = categoryId;
    else return res.status(200).json({ success: true, count: 0, total: 0, page: 1, pages: 0, products: [] });
  }
  if (brand) {
    const brandId = await resolveRefId(Brand, brand);
    if (brandId) query.brand = brandId;
    else return res.status(200).json({ success: true, count: 0, total: 0, page: 1, pages: 0, products: [] });
  }
  if (rating) query.ratingsAverage = { $gte: Number(rating) };
  if (minPrice || maxPrice) {
    query.price = {};
    if (minPrice) query.price.$gte = Number(minPrice);
    if (maxPrice) query.price.$lte = Number(maxPrice);
  }

  let sortOption = { createdAt: -1 };
  if (sort === "price_asc") sortOption = { price: 1 };
  if (sort === "price_desc") sortOption = { price: -1 };
  if (sort === "rating") sortOption = { ratingsAverage: -1 };
  if (sort === "popularity") sortOption = { soldCount: -1 };
  if (sort === "newest") sortOption = { createdAt: -1 };

  const skip = (Number(page) - 1) * Number(limit);

  const [products, total] = await Promise.all([
    Product.find(query)
      .populate("category", "name slug")
      .populate("brand", "name slug")
      .sort(sortOption)
      .skip(skip)
      .limit(Number(limit)),
    Product.countDocuments(query),
  ]);

  res.status(200).json({
    success: true,
    count: products.length,
    total,
    page: Number(page),
    pages: Math.ceil(total / Number(limit)),
    products,
  });
});

// @desc    Get single product by slug
// @route   GET /api/products/:slug
export const getProductBySlug = asyncHandler(async (req, res) => {
  const product = await Product.findOne({ slug: req.params.slug })
    .populate("category", "name slug")
    .populate("brand", "name slug")
    .populate("seller", "name");

  if (!product) throw new ApiError(404, "Product not found");

  const related = await Product.find({
    category: product.category,
    _id: { $ne: product._id },
  }).limit(8);

  res.status(200).json({ success: true, product, related });
});

// @desc    Create product
// @route   POST /api/products
export const createProduct = asyncHandler(async (req, res) => {
  const product = await Product.create({ ...req.body, seller: req.user._id });
  res.status(201).json({ success: true, message: "Product created", product });
});

// @desc    Update product
// @route   PUT /api/products/:id
export const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new ApiError(404, "Product not found");

  if (
    req.user.role === "seller" &&
    product.seller?.toString() !== req.user._id.toString()
  ) {
    throw new ApiError(403, "You can only update your own products");
  }

  const oldPrice = product.discountPrice || product.price;
  const wasOutOfStock = product.stock === 0;

  Object.assign(product, req.body);
  await product.save();

  const newPrice = product.discountPrice || product.price;

  // Trigger price drop alerts if price dropped by more than 5%
  if (newPrice < oldPrice && ((oldPrice - newPrice) / oldPrice) > 0.05) {
    await triggerPriceDropNotifications(product, oldPrice, newPrice);
  }

  // Trigger back-in-stock if product was out of stock and now has stock
  if (wasOutOfStock && product.stock > 0) {
    await triggerStockNotifications(product);
  }

  res.status(200).json({ success: true, message: "Product updated", product });
});

// @desc    Delete product
// @route   DELETE /api/products/:id
export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new ApiError(404, "Product not found");

  if (
    req.user.role === "seller" &&
    product.seller?.toString() !== req.user._id.toString()
  ) {
    throw new ApiError(403, "You can only delete your own products");
  }

  await product.deleteOne();
  res.status(200).json({ success: true, message: "Product deleted" });
});

// @desc    Get featured / trending / bestseller / new arrivals / flash sale
// @route   GET /api/products/collections/:type
export const getCollection = asyncHandler(async (req, res) => {
  const { type } = req.params;
  const limit = Number(req.query.limit) || 8;
  let query = { isActive: true };
  let sort = { createdAt: -1 };

  switch (type) {
    case "featured":
      query.isFeatured = true;
      break;
    case "trending":
      query.badge = "TRENDING";
      break;
    case "bestsellers":
      sort = { soldCount: -1 };
      break;
    case "new-arrivals":
      sort = { createdAt: -1 };
      break;
    case "flash-sale":
      query.discountPercent = { $gte: 20 };
      break;
    default:
      break;
  }

  const products = await Product.find(query).sort(sort).limit(limit);
  res.status(200).json({ success: true, products });
});
