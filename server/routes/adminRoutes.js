import express from "express";
import {
  getAdminStats,
  getSellerStats,
  getAllUsers,
  toggleBlockUser,
} from "../controllers/adminController.js";
import { protect, authorize } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.use(protect);
router.get("/stats", authorize("admin"), getAdminStats);
router.get("/seller-stats", authorize("seller"), getSellerStats);
router.get("/users", authorize("admin"), getAllUsers);
router.put("/users/:id/block", authorize("admin"), toggleBlockUser);

export default router;
