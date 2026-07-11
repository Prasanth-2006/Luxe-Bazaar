import express from "express";
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  getBrands,
  createBrand,
} from "../controllers/categoryController.js";
import { protect, authorize } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.get("/categories", getCategories);
router.post("/categories", protect, authorize("admin"), createCategory);
router.put("/categories/:id", protect, authorize("admin"), updateCategory);
router.delete("/categories/:id", protect, authorize("admin"), deleteCategory);

router.get("/brands", getBrands);
router.post("/brands", protect, authorize("admin"), createBrand);

export default router;
