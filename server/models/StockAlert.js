import mongoose from "mongoose";

const stockAlertSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    email: { type: String, required: true },
    notified: { type: Boolean, default: false },
  },
  { timestamps: true }
);

stockAlertSchema.index({ product: 1, email: 1 }, { unique: true });

export default mongoose.model("StockAlert", stockAlertSchema);
