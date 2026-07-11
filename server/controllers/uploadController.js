import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";

// @desc Upload image(s) and return accessible URL(s)
// @route POST /api/upload
export const uploadImage = asyncHandler(async (req, res) => {
  if (!req.files || req.files.length === 0) {
    throw new ApiError(400, "Please upload at least one image");
  }

  const urls = req.files.map(
    (file) => `${req.protocol}://${req.get("host")}/uploads/${file.filename}`
  );

  res.status(200).json({ success: true, urls });
});
