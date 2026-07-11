import Review from "../models/Review.js";
import Product from "../models/Product.js";
import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import { awardCoins } from "./coinController.js";
import { createNotification } from "./notificationController.js";

const recalculateRatings = async (productId) => {
  const stats = await Review.aggregate([
    { $match: { product: productId } },
    { $group: { _id: "$product", avgRating: { $avg: "$rating" }, count: { $sum: 1 } } },
  ]);

  await Product.findByIdAndUpdate(productId, {
    ratingsAverage: stats[0]?.avgRating?.toFixed(1) || 0,
    ratingsCount: stats[0]?.count || 0,
  });
};

// @desc Get reviews for a product
// @route GET /api/reviews/:productId
export const getProductReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find({ product: req.params.productId })
    .populate("user", "name avatar")
    .sort({ createdAt: -1 });
  res.status(200).json({ success: true, reviews });
});

// @desc Create review
// @route POST /api/reviews/:productId
export const createReview = asyncHandler(async (req, res) => {
  const { rating, comment, images } = req.body;
  const { productId } = req.params;

  const existing = await Review.findOne({ product: productId, user: req.user._id });
  if (existing) throw new ApiError(400, "You already reviewed this product");

  const review = await Review.create({
    product: productId,
    user: req.user._id,
    rating,
    comment,
    images,
  });

  await recalculateRatings(productId);

  // Award 50 Luxe Coins for writing a review
  await awardCoins(req.user._id, 50, "Review submitted");
  await createNotification(
    req.user._id,
    "coins_earned",
    "+50 Luxe Coins for Your Review! 🪙",
    "Thanks for sharing your thoughts! 50 Luxe Coins have been added to your account."
  );

  res.status(201).json({ success: true, message: "Review submitted", review });
});

// @desc Delete review
// @route DELETE /api/reviews/:id
export const deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) throw new ApiError(404, "Review not found");

  if (review.user.toString() !== req.user._id.toString() && req.user.role !== "admin") {
    throw new ApiError(403, "Not authorized to delete this review");
  }

  const productId = review.product;
  await review.deleteOne();
  await recalculateRatings(productId);

  res.status(200).json({ success: true, message: "Review deleted" });
});
