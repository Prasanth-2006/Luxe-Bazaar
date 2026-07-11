import { verifyToken } from "../utils/generateToken.js";
import User from "../models/User.js";
import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";

export const protect = asyncHandler(async (req, res, next) => {
  let token;

  if (req.headers.authorization?.startsWith("Bearer")) {
    token = req.headers.authorization.split(" ")[1];
  }

  if (!token) {
    throw new ApiError(401, "Not authorized. Please login.");
  }

  try {
    const decoded = verifyToken(token);
    const user = await User.findById(decoded.id);
    if (!user) throw new ApiError(401, "User no longer exists.");
    if (user.isBlocked) throw new ApiError(403, "Your account has been blocked.");
    req.user = user;
    next();
  } catch (error) {
    throw new ApiError(401, "Invalid or expired token.");
  }
});

export const authorize =
  (...roles) =>
  (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      throw new ApiError(403, `Role '${req.user.role}' is not allowed to access this resource.`);
    }
    next();
  };
