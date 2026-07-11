import User from "../models/User.js";
import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";

const COINS_PER_RUPEE = 0.1;   // 1 coin per ₹10 spent
const COIN_VALUE      = 0.10;  // 1 coin = ₹0.10
const MIN_REDEEM      = 100;   // minimum coins to redeem

// @desc  Get coin balance + log
// @route GET /api/coins
export const getCoinBalance = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select("luxeCoins coinsLog name");
  res.status(200).json({
    success: true,
    coins: user.luxeCoins,
    rupeeValue: parseFloat((user.luxeCoins * COIN_VALUE).toFixed(2)),
    log: user.coinsLog.slice(-20).reverse(),
  });
});

// @desc  Redeem coins at checkout (returns discount amount)
// @route POST /api/coins/redeem
export const redeemCoins = asyncHandler(async (req, res) => {
  const { coinsToRedeem } = req.body;
  const user = await User.findById(req.user._id);

  if (coinsToRedeem < MIN_REDEEM) {
    throw new ApiError(400, `Minimum ${MIN_REDEEM} Luxe Coins required to redeem`);
  }
  if (coinsToRedeem > user.luxeCoins) {
    throw new ApiError(400, "You don't have enough Luxe Coins");
  }

  const discountAmount = parseFloat((coinsToRedeem * COIN_VALUE).toFixed(2));

  res.status(200).json({
    success: true,
    coinsToRedeem,
    discountAmount,
    message: `${coinsToRedeem} Luxe Coins redeemed for ₹${discountAmount} off`,
  });
});

// ─── Internal helpers called from other controllers ───────────────────────

export const awardCoins = async (userId, amount, reason) => {
  try {
    await User.findByIdAndUpdate(userId, {
      $inc: { luxeCoins: amount },
      $push: {
        coinsLog: {
          amount,
          type: "earned",
          reason,
          date: new Date(),
        },
      },
    });
  } catch (err) {
    console.error("Award coins error:", err.message);
  }
};

export const deductCoins = async (userId, amount, reason) => {
  try {
    await User.findByIdAndUpdate(userId, {
      $inc: { luxeCoins: -amount },
      $push: {
        coinsLog: {
          amount,
          type: "redeemed",
          reason,
          date: new Date(),
        },
      },
    });
  } catch (err) {
    console.error("Deduct coins error:", err.message);
  }
};

export { COINS_PER_RUPEE, COIN_VALUE, MIN_REDEEM };
