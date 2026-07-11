import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { HiX } from "react-icons/hi";
import { FiLock, FiCreditCard, FiCheck } from "react-icons/fi";
import { SiVisa, SiMastercard } from "react-icons/si";
import toast from "react-hot-toast";

const STEPS = { FORM: "form", PROCESSING: "processing", SUCCESS: "success" };

const formatCard = (val) =>
  val.replace(/\D/g, "").slice(0, 16).replace(/(.{4})/g, "$1 ").trim();

const formatExpiry = (val) => {
  const d = val.replace(/\D/g, "").slice(0, 4);
  return d.length >= 3 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
};

const PaymentModal = ({ isOpen, onClose, amount, paymentMethod, onSuccess }) => {
  const [step, setStep] = useState(STEPS.FORM);
  const [form, setForm] = useState({ cardNumber: "", expiry: "", cvv: "", name: "" });
  const [upiId, setUpiId] = useState("");
  const [errors, setErrors] = useState({});

  const isUPI = paymentMethod === "WALLET";
  const isCard = paymentMethod === "RAZORPAY" || paymentMethod === "STRIPE";

  const validate = () => {
    const e = {};
    if (isCard) {
      if (form.cardNumber.replace(/\s/g, "").length < 16) e.cardNumber = "Enter valid 16-digit card number";
      if (!form.expiry.match(/^\d{2}\/\d{2}$/)) e.expiry = "Enter valid expiry MM/YY";
      if (form.cvv.length < 3) e.cvv = "Enter valid CVV";
      if (!form.name.trim()) e.name = "Cardholder name required";
    }
    if (isUPI) {
      if (!upiId.match(/^[\w.-]+@[\w]+$/)) e.upiId = "Enter valid UPI ID (e.g. name@upi)";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handlePay = () => {
    if (!validate()) return;
    setStep(STEPS.PROCESSING);
    setTimeout(() => {
      setStep(STEPS.SUCCESS);
      setTimeout(() => {
        onSuccess();
        onClose();
        setStep(STEPS.FORM);
        setForm({ cardNumber: "", expiry: "", cvv: "", name: "" });
        setUpiId("");
      }, 2000);
    }, 2500);
  };

  const cardBrand = form.cardNumber.startsWith("4") ? "visa" :
    form.cardNumber.startsWith("5") ? "mastercard" : null;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 z-50 backdrop-blur-sm"
            onClick={step !== STEPS.PROCESSING ? onClose : undefined}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 30 }}
            transition={{ type: "spring", stiffness: 280, damping: 28 }}
            className="fixed z-50 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[95vw] max-w-md bg-white rounded-luxe shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="bg-primary px-6 py-5 flex items-center justify-between">
              <div>
                <p className="text-secondary text-xs uppercase tracking-widest font-semibold">
                  {paymentMethod === "RAZORPAY" ? "Razorpay" : paymentMethod === "STRIPE" ? "Stripe" : "UPI"} Secure Payment
                </p>
                <p className="text-cream font-display text-xl mt-0.5">Pay ₹{amount}</p>
              </div>
              <div className="flex items-center gap-3">
                <FiLock className="text-secondary" size={18} />
                {step !== STEPS.PROCESSING && (
                  <button onClick={onClose} className="text-cream/60 hover:text-cream">
                    <HiX size={20} />
                  </button>
                )}
              </div>
            </div>

            <div className="p-6">
              {/* ─── FORM STEP ─── */}
              {step === STEPS.FORM && (
                <div className="space-y-4">
                  {isCard && (
                    <>
                      {/* Card number */}
                      <div>
                        <label className="text-xs font-semibold text-primary/60 uppercase tracking-wide mb-1.5 block">Card Number</label>
                        <div className="relative">
                          <input
                            value={form.cardNumber}
                            onChange={(e) => setForm({ ...form, cardNumber: formatCard(e.target.value) })}
                            placeholder="1234 5678 9012 3456"
                            maxLength={19}
                            className="w-full px-4 py-3 pr-14 border border-secondary/30 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-secondary font-mono"
                          />
                          <div className="absolute right-3 top-1/2 -translate-y-1/2 text-xl">
                            {cardBrand === "visa" && <SiVisa className="text-blue-700" />}
                            {cardBrand === "mastercard" && <SiMastercard className="text-red-600" />}
                            {!cardBrand && <FiCreditCard className="text-primary/30" />}
                          </div>
                        </div>
                        {errors.cardNumber && <p className="text-red-500 text-xs mt-1">{errors.cardNumber}</p>}
                      </div>

                      {/* Expiry + CVV */}
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="text-xs font-semibold text-primary/60 uppercase tracking-wide mb-1.5 block">Expiry</label>
                          <input
                            value={form.expiry}
                            onChange={(e) => setForm({ ...form, expiry: formatExpiry(e.target.value) })}
                            placeholder="MM/YY"
                            maxLength={5}
                            className="w-full px-4 py-3 border border-secondary/30 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-secondary font-mono"
                          />
                          {errors.expiry && <p className="text-red-500 text-xs mt-1">{errors.expiry}</p>}
                        </div>
                        <div>
                          <label className="text-xs font-semibold text-primary/60 uppercase tracking-wide mb-1.5 block">CVV</label>
                          <input
                            value={form.cvv}
                            onChange={(e) => setForm({ ...form, cvv: e.target.value.replace(/\D/g, "").slice(0, 4) })}
                            placeholder="•••"
                            maxLength={4}
                            type="password"
                            className="w-full px-4 py-3 border border-secondary/30 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-secondary font-mono"
                          />
                          {errors.cvv && <p className="text-red-500 text-xs mt-1">{errors.cvv}</p>}
                        </div>
                      </div>

                      {/* Name */}
                      <div>
                        <label className="text-xs font-semibold text-primary/60 uppercase tracking-wide mb-1.5 block">Cardholder Name</label>
                        <input
                          value={form.name}
                          onChange={(e) => setForm({ ...form, name: e.target.value })}
                          placeholder="Name as on card"
                          className="w-full px-4 py-3 border border-secondary/30 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-secondary"
                        />
                        {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
                      </div>
                    </>
                  )}

                  {isUPI && (
                    <div>
                      <label className="text-xs font-semibold text-primary/60 uppercase tracking-wide mb-1.5 block">UPI ID</label>
                      <input
                        value={upiId}
                        onChange={(e) => setUpiId(e.target.value)}
                        placeholder="yourname@upi"
                        className="w-full px-4 py-3 border border-secondary/30 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-secondary"
                      />
                      {errors.upiId && <p className="text-red-500 text-xs mt-1">{errors.upiId}</p>}
                      <p className="text-xs text-primary/40 mt-2">Supports GPay, PhonePe, Paytm, BHIM & more</p>
                    </div>
                  )}

                  {/* Security note */}
                  <div className="flex items-center gap-2 bg-emerald-50 rounded-xl px-4 py-3 text-xs text-emerald-700">
                    <FiLock size={13} />
                    <span>Your payment information is encrypted and secure.</span>
                  </div>

                  <button onClick={handlePay} className="btn-luxe w-full mt-2 py-3.5 text-base">
                    Pay ₹{amount} Securely
                  </button>
                </div>
              )}

              {/* ─── PROCESSING STEP ─── */}
              {step === STEPS.PROCESSING && (
                <div className="py-12 text-center">
                  <div className="relative w-20 h-20 mx-auto mb-6">
                    <div className="absolute inset-0 border-4 border-secondary/20 rounded-full" />
                    <div className="absolute inset-0 border-4 border-secondary border-t-transparent rounded-full animate-spin" />
                    <FiLock className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-secondary text-2xl" />
                  </div>
                  <p className="font-display text-xl text-primary mb-2">Processing Payment</p>
                  <p className="text-sm text-primary/50">Please wait, do not close this window...</p>
                </div>
              )}

              {/* ─── SUCCESS STEP ─── */}
              {step === STEPS.SUCCESS && (
                <div className="py-12 text-center">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 300, damping: 20 }}
                    className="w-20 h-20 mx-auto mb-6 bg-emerald-100 rounded-full flex items-center justify-center"
                  >
                    <FiCheck className="text-emerald-600 text-4xl" />
                  </motion.div>
                  <p className="font-display text-2xl text-primary mb-2">Payment Successful!</p>
                  <p className="text-sm text-primary/50">₹{amount} paid successfully. Redirecting...</p>
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default PaymentModal;
