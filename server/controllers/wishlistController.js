import User from "../models/User.js";
import asyncHandler from "../utils/asyncHandler.js";

// @desc Get wishlist
// @route GET /api/wishlist
export const getWishlist = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate(
    "wishlist",
    "title images price discountPrice slug ratingsAverage category"
  );
  res.status(200).json({ success: true, wishlist: user.wishlist });
});

// @desc Toggle item in wishlist
// @route POST /api/wishlist/:productId
export const toggleWishlist = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  const { productId } = req.params;

  const exists = user.wishlist.some((id) => id.toString() === productId);

  if (exists) {
    user.wishlist = user.wishlist.filter((id) => id.toString() !== productId);
  } else {
    user.wishlist.push(productId);
  }

  await user.save();
  res.status(200).json({
    success: true,
    message: exists ? "Removed from wishlist" : "Added to wishlist",
    wishlist: user.wishlist,
  });
});
