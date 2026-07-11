import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import crypto from "crypto";

const addressSchema = new mongoose.Schema(
  {
    label: { type: String, default: "Home" },
    fullName: String, phone: String,
    line1: String, line2: String,
    city: String, state: String, pincode: String,
    isDefault: { type: Boolean, default: false },
  },
  { _id: true, timestamps: true }
);

const loyaltyHistorySchema = new mongoose.Schema(
  {
    action: { type: String, enum: ["earned", "redeemed", "bonus", "referral"] },
    points: Number,
    description: String,
    orderId: { type: mongoose.Schema.Types.ObjectId, ref: "Order" },
  },
  { timestamps: true }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, "Name is required"], trim: true },
    email: { type: String, required: [true, "Email is required"], unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 6, select: false },
    role: { type: String, enum: ["customer", "seller", "admin"], default: "customer" },
    phone: { type: String },
    avatar: { type: String, default: "" },
    addresses: [addressSchema],
    luxeCoins: { type: Number, default: 0 },
    coinsLog: [
      {
        amount: Number,
        type: { type: String, enum: ["earned", "redeemed"] },
        reason: String,
        date: { type: Date, default: Date.now },
      },
    ],
    wishlist: [{ type: mongoose.Schema.Types.ObjectId, ref: "Product" }],
    isVerified: { type: Boolean, default: true },
    isBlocked: { type: Boolean, default: false },
    // Loyalty system
    loyaltyPoints: { type: Number, default: 0 },
    loyaltyHistory: [loyaltyHistorySchema],
    // Referral system
    referralCode: { type: String, unique: true, sparse: true },
    referredBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    referralCount: { type: Number, default: 0 },
    resetPasswordToken: String,
    resetPasswordExpire: Date,
  },
  { timestamps: true }
);

userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

// Auto-generate referral code on first save
userSchema.pre("save", function (next) {
  if (!this.referralCode) {
    this.referralCode = this.name.substring(0, 3).toUpperCase() +
      crypto.randomBytes(3).toString("hex").toUpperCase();
  }
  next();
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.toSafeObject = function () {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

export default mongoose.model("User", userSchema);
