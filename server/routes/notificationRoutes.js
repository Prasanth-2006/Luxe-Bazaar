import express from "express";
import {
  getNotifications,
  markAllRead,
  markRead,
  subscribeStock,
  checkStockSubscription,
} from "../controllers/notificationController.js";
import { protect } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.use(protect);
router.get("/", getNotifications);
router.put("/read-all", markAllRead);
router.put("/:id/read", markRead);
router.post("/stock/:productId", subscribeStock);
router.get("/stock/:productId/status", checkStockSubscription);

export default router;
