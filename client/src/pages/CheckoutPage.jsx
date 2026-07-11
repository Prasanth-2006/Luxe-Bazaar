import { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate, Link } from "react-router-dom";
import toast from "react-hot-toast";
import { HiOutlineShoppingBag } from "react-icons/hi";
import { FiTruck, FiCreditCard, FiSmartphone, FiDollarSign } from "react-icons/fi";
import { HiSparkles } from "react-icons/hi2";
import { createOrderApi } from "../services/shopService";
import { applyCoupon, fetchCart } from "../redux/slices/cartSlice";
import { getCoinBalanceApi, redeemCoinsApi } from "../services/shopService";
import PaymentModal from "../components/payment/PaymentModal";

const PAYMENT_OPTIONS = [
  { value: "COD",      label: "Cash on Delivery", icon: FiDollarSign, desc: "Pay when delivered" },
  { value: "RAZORPAY", label: "Razorpay",          icon: FiCreditCard, desc: "Credit / Debit / NetBanking" },
  { value: "STRIPE",   label: "Stripe",            icon: FiCreditCard, desc: "International cards" },
  { value: "WALLET",   label: "UPI / Wallet",      icon: FiSmartphone, desc: "GPay, PhonePe, Paytm" },
];

const CheckoutPage = () => {
  const { items, couponDiscount } = useSelector((s) => s.cart);
  const { user, isAuthenticated } = useSelector((s) => s.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [address, setAddress] = useState({
    fullName: user?.name || "", phone: user?.phone || "",
    line1: "", line2: "", city: "", state: "", pincode: "",
  });
  const [paymentMethod, setPaymentMethod] = useState("COD");
  const [couponCode, setCouponCode] = useState("");
  const [couponLoading, setCouponLoading] = useState(false);
  const [placing, setPlacing] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [coinBalance, setCoinBalance] = useState(0);
  const [coinsToRedeem, setCoinsToRedeem] = useState(0);
  const [coinsDiscount, setCoinsDiscount] = useState(0);

  useEffect(() => {
    if (isAuthenticated) {
      getCoinBalanceApi().then((r) => setCoinBalance(r.data.coins)).catch(() => {});
    }
  }, [isAuthenticated]);

  const subtotal = items.reduce((sum, i) => sum + i.priceAtAdd * i.quantity, 0);
  const shippingFee = subtotal > 1999 ? 0 : 99;
  const tax = Math.round(subtotal * 0.05);
  const total = Math.max(subtotal + shippingFee + tax - couponDiscount - coinsDiscount, 0);

  const handleRedeemCoins = async () => {
    if (coinsToRedeem < 100) return toast.error("Minimum 100 coins required");
    if (coinsToRedeem > coinBalance) return toast.error("Not enough coins");
    try {
      const res = await redeemCoinsApi(coinsToRedeem);
      setCoinsDiscount(res.data.discountAmount);
      toast.success(res.data.message);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to redeem coins");
    }
  };

  if (!isAuthenticated) return (
    <div className="max-w-xl mx-auto px-4 py-24 text-center">
      <h2 className="font-display text-2xl text-primary mb-4">Please login to checkout</h2>
      <Link to="/login" className="btn-luxe">Login</Link>
    </div>
  );

  const validateAddress = () => {
    if (!address.fullName.trim()) { toast.error("Please enter your full name"); return false; }
    if (!address.phone.trim()) { toast.error("Please enter your phone number"); return false; }
    if (!address.line1.trim()) { toast.error("Please enter your delivery address"); return false; }
    if (!address.city.trim()) { toast.error("Please enter your city"); return false; }
    if (!address.pincode.trim()) { toast.error("Please enter your pincode"); return false; }
    if (items.length === 0) { toast.error("Your bag is empty"); return false; }
    return true;
  };

  const handlePlaceOrder = () => {
    if (!validateAddress()) return;
    if (paymentMethod !== "COD") {
      // Show payment modal for online payments
      setShowPaymentModal(true);
    } else {
      submitOrder();
    }
  };

  const submitOrder = async () => {
    setPlacing(true);
    try {
      await createOrderApi({ shippingAddress: address, paymentMethod, coinsRedeemed: coinsDiscount > 0 ? coinsToRedeem : 0 });
      dispatch(fetchCart());
      toast.success("🎉 Order placed successfully!");
      navigate("/orders");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to place order");
    } finally {
      setPlacing(false);
    }
  };

  const handlePaymentSuccess = async () => {
    setShowPaymentModal(false);
    await submitOrder();
  };

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    setCouponLoading(true);
    await dispatch(applyCoupon(couponCode));
    setCouponLoading(false);
  };

  // Use saved address if available
  const savedAddresses = user?.addresses || [];

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-10 py-10">
      <h1 className="font-display text-4xl text-primary mb-8 flex items-center gap-3">
        <HiOutlineShoppingBag className="text-secondary" /> Checkout
      </h1>

      <div className="grid md:grid-cols-[1fr_380px] gap-8">
        {/* Left column */}
        <div className="space-y-6">

          {/* Saved addresses */}
          {savedAddresses.length > 0 && (
            <div className="bg-white rounded-luxe shadow-luxe p-6">
              <h2 className="font-semibold text-base text-primary mb-3">Saved Addresses</h2>
              <div className="grid sm:grid-cols-2 gap-3">
                {savedAddresses.map((a) => (
                  <button
                    key={a._id}
                    onClick={() => setAddress({
                      fullName: a.fullName, phone: a.phone,
                      line1: a.line1, line2: a.line2 || "",
                      city: a.city, state: a.state || "", pincode: a.pincode,
                    })}
                    className="text-left border border-secondary/20 rounded-xl p-4 text-sm hover:border-secondary hover:bg-secondary/5 transition"
                  >
                    <p className="font-medium text-primary">{a.fullName}</p>
                    <p className="text-primary/60 text-xs mt-1">{a.line1}, {a.city} — {a.pincode}</p>
                    <p className="text-secondary text-xs mt-1 font-medium">Use this address →</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Address form */}
          <div className="bg-white rounded-luxe shadow-luxe p-6">
            <h2 className="font-semibold text-base text-primary mb-4 flex items-center gap-2">
              <FiTruck className="text-secondary" /> Delivery Address
            </h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <input placeholder="Full Name *" value={address.fullName}
                onChange={(e) => setAddress({ ...address, fullName: e.target.value })}
                className="px-4 py-3 rounded-xl border border-secondary/30 text-sm focus:outline-none focus:ring-2 focus:ring-secondary" />
              <input placeholder="Phone Number *" value={address.phone}
                onChange={(e) => setAddress({ ...address, phone: e.target.value })}
                className="px-4 py-3 rounded-xl border border-secondary/30 text-sm focus:outline-none focus:ring-2 focus:ring-secondary" />
              <textarea placeholder="House/Flat no, Street, Area *" value={address.line1}
                onChange={(e) => setAddress({ ...address, line1: e.target.value })}
                rows={2}
                className="sm:col-span-2 w-full px-4 py-3 rounded-xl border border-secondary/30 text-sm focus:outline-none focus:ring-2 focus:ring-secondary" />
              <input placeholder="Landmark (optional)" value={address.line2}
                onChange={(e) => setAddress({ ...address, line2: e.target.value })}
                className="sm:col-span-2 px-4 py-3 rounded-xl border border-secondary/30 text-sm focus:outline-none focus:ring-2 focus:ring-secondary" />
              <input placeholder="City *" value={address.city}
                onChange={(e) => setAddress({ ...address, city: e.target.value })}
                className="px-4 py-3 rounded-xl border border-secondary/30 text-sm focus:outline-none focus:ring-2 focus:ring-secondary" />
              <input placeholder="State" value={address.state}
                onChange={(e) => setAddress({ ...address, state: e.target.value })}
                className="px-4 py-3 rounded-xl border border-secondary/30 text-sm focus:outline-none focus:ring-2 focus:ring-secondary" />
              <input placeholder="Pincode *" value={address.pincode}
                onChange={(e) => setAddress({ ...address, pincode: e.target.value })}
                className="px-4 py-3 rounded-xl border border-secondary/30 text-sm focus:outline-none focus:ring-2 focus:ring-secondary" />
            </div>
          </div>

          {/* Payment method */}
          <div className="bg-white rounded-luxe shadow-luxe p-6">
            <h2 className="font-semibold text-base text-primary mb-4 flex items-center gap-2">
              <FiCreditCard className="text-secondary" /> Payment Method
            </h2>
            <div className="grid sm:grid-cols-2 gap-3">
              {PAYMENT_OPTIONS.map((opt) => (
                <label
                  key={opt.value}
                  className={`flex items-center gap-3 border-2 rounded-xl p-4 cursor-pointer transition ${
                    paymentMethod === opt.value
                      ? "border-secondary bg-secondary/5"
                      : "border-secondary/20 hover:border-secondary/50"
                  }`}
                >
                  <input
                    type="radio" name="payment" value={opt.value}
                    checked={paymentMethod === opt.value}
                    onChange={() => setPaymentMethod(opt.value)}
                    className="accent-secondary"
                  />
                  <opt.icon className="text-secondary shrink-0" size={18} />
                  <div>
                    <p className="font-medium text-sm text-primary">{opt.label}</p>
                    <p className="text-xs text-primary/50">{opt.desc}</p>
                  </div>
                </label>
              ))}
            </div>
            {paymentMethod !== "COD" && (
              <p className="text-xs text-primary/50 mt-3 flex items-center gap-1">
                🔒 Secured by 256-bit encryption. Your card details are never stored.
              </p>
            )}
          </div>
        </div>

        {/* Right column — Order Summary */}
        <div className="bg-white rounded-luxe shadow-luxe p-6 h-fit sticky top-24">
          <h2 className="font-semibold text-base text-primary mb-4">Order Summary</h2>

          <div className="space-y-3 max-h-52 overflow-y-auto mb-5 pr-1">
            {items.map((item) => (
              <div key={item._id} className="flex items-center gap-3 text-sm">
                <img src={item.product?.images?.[0]} className="w-12 h-12 rounded-lg object-cover shrink-0" alt="" />
                <div className="flex-1 min-w-0">
                  <p className="text-primary font-medium text-xs line-clamp-1">{item.product?.title}</p>
                  <p className="text-primary/50 text-xs">Qty: {item.quantity}</p>
                </div>
                <p className="font-medium text-sm shrink-0">₹{item.priceAtAdd * item.quantity}</p>
              </div>
            ))}
          </div>

          {/* Coupon */}
          <div className="flex gap-2 mb-4">
            <input
              placeholder="Coupon code"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
              className="flex-1 px-3 py-2.5 rounded-full border border-secondary/30 text-sm focus:outline-none"
            />
            <button
              onClick={handleApplyCoupon}
              disabled={couponLoading}
              className="btn-luxe-outline text-sm py-2 px-4"
            >
              {couponLoading ? "..." : "Apply"}
            </button>
          </div>

          {/* Luxe Coins */}
          {coinBalance >= 100 && (
            <div className="bg-secondary/10 rounded-xl p-3 mb-4">
              <p className="text-xs font-semibold text-primary flex items-center gap-1 mb-2">
                <HiSparkles className="text-secondary" />
                You have {coinBalance} Luxe Coins (worth ₹{(coinBalance * 0.1).toFixed(0)})
              </p>
              {coinsDiscount > 0 ? (
                <div className="flex items-center justify-between text-xs">
                  <span className="text-emerald-600 font-medium">✓ {coinsToRedeem} coins applied</span>
                  <button onClick={() => { setCoinsDiscount(0); setCoinsToRedeem(0); }} className="text-rose-500 underline">Remove</button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <input
                    type="number"
                    min={100}
                    max={coinBalance}
                    step={100}
                    placeholder="Coins to redeem"
                    value={coinsToRedeem || ""}
                    onChange={(e) => setCoinsToRedeem(Number(e.target.value))}
                    className="flex-1 px-3 py-1.5 rounded-full border border-secondary/30 text-xs"
                  />
                  <button onClick={handleRedeemCoins} className="bg-primary text-cream px-3 py-1.5 rounded-full text-xs">
                    Redeem
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Totals */}
          <div className="space-y-2 text-sm border-t border-secondary/20 pt-4">
            <div className="flex justify-between text-primary/70"><span>Subtotal</span><span>₹{subtotal}</span></div>
            <div className="flex justify-between text-primary/70">
              <span>Shipping</span>
              <span className={shippingFee === 0 ? "text-emerald-600 font-medium" : ""}>
                {shippingFee === 0 ? "FREE" : `₹${shippingFee}`}
              </span>
            </div>
            <div className="flex justify-between text-primary/70"><span>GST (5%)</span><span>₹{tax}</span></div>
            {couponDiscount > 0 && (
              <div className="flex justify-between text-emerald-600 font-medium">
                <span>Coupon Discount</span><span>-₹{couponDiscount}</span>
              </div>
            )}
            {coinsDiscount > 0 && (
              <div className="flex justify-between text-yellow-600 font-medium">
                <span>Luxe Coins ({coinsToRedeem} coins)</span><span>-₹{coinsDiscount.toFixed(2)}</span>
              </div>
            )}
            {subtotal > 1999 && (
              <p className="text-xs text-emerald-600 font-medium">✓ Free shipping applied on orders above ₹1999</p>
            )}
            <div className="flex justify-between font-semibold text-base text-primary pt-3 border-t border-secondary/20">
              <span>Total</span><span>₹{total}</span>
            </div>
          </div>

          <button
            onClick={handlePlaceOrder}
            disabled={placing || items.length === 0}
            className="btn-luxe w-full mt-5 py-3.5 disabled:opacity-50"
          >
            {placing ? "Placing Order..." : paymentMethod === "COD" ? "Place Order" : `Pay ₹${total}`}
          </button>

          <Link to="/shop" className="block text-center text-xs text-secondary mt-3 underline">
            ← Continue Shopping
          </Link>
        </div>
      </div>

      {/* Payment Modal */}
      <PaymentModal
        isOpen={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        amount={total}
        paymentMethod={paymentMethod}
        onSuccess={handlePaymentSuccess}
      />
    </div>
  );
};

export default CheckoutPage;
