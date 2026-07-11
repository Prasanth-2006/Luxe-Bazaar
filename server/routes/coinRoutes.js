import express from "express";
import { getCoinBalance, redeemCoins } from "../controllers/coinController.js";
import { protect } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.use(protect);
router.get("/", getCoinBalance);
router.post("/redeem", redeemCoins);

export default router;
