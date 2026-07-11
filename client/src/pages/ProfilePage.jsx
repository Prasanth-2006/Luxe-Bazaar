import { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { FiUser, FiMapPin, FiLock } from "react-icons/fi";
import { HiSparkles } from "react-icons/hi2";
import { motion } from "framer-motion";
import { updateProfile } from "../redux/slices/authSlice";
import { addAddressApi, deleteAddressApi, changePasswordApi } from "../services/authService";
import { getCoinBalanceApi } from "../services/shopService";

const TABS = ["Profile", "Addresses", "Luxe Coins", "Change Password"];

const ProfilePage = () => {
  const { user } = useSelector((s) => s.auth);
  const dispatch = useDispatch();
  const [tab, setTab] = useState("Profile");
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: user?.name || "", phone: user?.phone || "" });
  const [addresses, setAddresses] = useState(user?.addresses || []);
  const [newAddress, setNewAddress] = useState({ fullName: "", phone: "", line1: "", city: "", state: "", pincode: "" });
  const [passwordForm, setPasswordForm] = useState({ currentPassword: "", newPassword: "" });
  const [coins, setCoins] = useState(null);

  useEffect(() => {
    if (tab === "Luxe Coins") {
      getCoinBalanceApi().then((r) => setCoins(r.data)).catch(console.error);
    }
  }, [tab]);

  const handleSave = async () => {
    await dispatch(updateProfile(form));
    setEditing(false);
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    try {
      const res = await addAddressApi(newAddress);
      setAddresses(res.data.addresses);
      setNewAddress({ fullName: "", phone: "", line1: "", city: "", state: "", pincode: "" });
      toast.success("Address added!");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to add address");
    }
  };

  const handleDeleteAddress = async (id) => {
    try {
      const res = await deleteAddressApi(id);
      setAddresses(res.data.addresses);
      toast.success("Address removed");
    } catch (err) {
      toast.error("Failed to remove");
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    try {
      await changePasswordApi(passwordForm);
      toast.success("Password changed successfully!");
      setPasswordForm({ currentPassword: "", newPassword: "" });
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to change password");
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 md:px-10 py-10">
      <h1 className="font-display text-4xl text-primary mb-6">My Account</h1>

      {/* Tab bar */}
      <div className="flex flex-wrap gap-2 mb-8">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-5 py-2 rounded-full text-sm font-medium transition ${
              tab === t ? "bg-primary text-cream" : "bg-white border border-primary/20 text-primary hover:border-secondary"
            }`}
          >
            {t}
          </button>
        ))}
        <Link to="/orders" className="px-5 py-2 rounded-full text-sm font-medium bg-white border border-primary/20 text-primary hover:border-secondary transition">
          My Orders
        </Link>
      </div>

      {/* ── Profile ── */}
      {tab === "Profile" && (
        <div className="bg-white rounded-luxe shadow-luxe p-6 md:p-8">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-16 h-16 rounded-full bg-secondary/20 flex items-center justify-center font-display text-2xl text-secondary">
              {user?.name?.[0]}
            </div>
            <div>
              <p className="font-semibold text-primary text-lg">{user?.name}</p>
              <p className="text-sm text-primary/50">{user?.email}</p>
              <p className="text-xs text-secondary capitalize mt-0.5">{user?.role} account</p>
            </div>
          </div>

          {editing ? (
            <div className="space-y-4 max-w-md">
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-secondary/30 text-sm" placeholder="Full Name" />
              <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-secondary/30 text-sm" placeholder="Phone" />
              <div className="flex gap-3">
                <button onClick={handleSave} className="btn-luxe text-sm py-2.5">Save Changes</button>
                <button onClick={() => setEditing(false)} className="btn-luxe-outline text-sm py-2.5">Cancel</button>
              </div>
            </div>
          ) : (
            <div className="space-y-3 text-sm text-primary/70 max-w-sm">
              <p><span className="font-semibold text-primary">Name:</span> {user?.name}</p>
              <p><span className="font-semibold text-primary">Email:</span> {user?.email}</p>
              <p><span className="font-semibold text-primary">Phone:</span> {user?.phone || "—"}</p>
              <button onClick={() => setEditing(true)} className="btn-luxe text-sm py-2.5 mt-4">Edit Profile</button>
            </div>
          )}
        </div>
      )}

      {/* ── Addresses ── */}
      {tab === "Addresses" && (
        <div className="bg-white rounded-luxe shadow-luxe p-6 md:p-8 space-y-6">
          <h2 className="font-semibold text-lg text-primary flex items-center gap-2">
            <FiMapPin className="text-secondary" /> Saved Addresses
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {addresses.length === 0 && (
              <p className="text-sm text-primary/50 col-span-2">No saved addresses yet.</p>
            )}
            {addresses.map((a) => (
              <div key={a._id} className="border border-secondary/20 rounded-xl p-4 text-sm relative hover:border-secondary transition">
                <p className="font-medium text-primary">{a.fullName}</p>
                <p className="text-primary/60 mt-1">{a.line1}</p>
                <p className="text-primary/60">{a.city}, {a.state} — {a.pincode}</p>
                <p className="text-primary/60">{a.phone}</p>
                <button onClick={() => handleDeleteAddress(a._id)}
                  className="text-rose-500 text-xs mt-3 hover:text-rose-700">Remove</button>
              </div>
            ))}
          </div>

          <form onSubmit={handleAddAddress} className="border-t border-secondary/20 pt-6 grid sm:grid-cols-2 gap-3">
            <h3 className="font-medium text-sm text-primary sm:col-span-2">Add New Address</h3>
            {[
              { key: "fullName", placeholder: "Full Name *" },
              { key: "phone", placeholder: "Phone *" },
            ].map(({ key, placeholder }) => (
              <input key={key} required placeholder={placeholder} value={newAddress[key]}
                onChange={(e) => setNewAddress({ ...newAddress, [key]: e.target.value })}
                className="px-4 py-2.5 rounded-xl border border-secondary/30 text-sm" />
            ))}
            <input required placeholder="Full Address *" value={newAddress.line1}
              onChange={(e) => setNewAddress({ ...newAddress, line1: e.target.value })}
              className="sm:col-span-2 px-4 py-2.5 rounded-xl border border-secondary/30 text-sm" />
            <input required placeholder="City *" value={newAddress.city}
              onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
              className="px-4 py-2.5 rounded-xl border border-secondary/30 text-sm" />
            <input placeholder="State" value={newAddress.state}
              onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })}
              className="px-4 py-2.5 rounded-xl border border-secondary/30 text-sm" />
            <input required placeholder="Pincode *" value={newAddress.pincode}
              onChange={(e) => setNewAddress({ ...newAddress, pincode: e.target.value })}
              className="px-4 py-2.5 rounded-xl border border-secondary/30 text-sm" />
            <button className="btn-luxe text-sm py-2.5 sm:col-span-2">Add Address</button>
          </form>
        </div>
      )}

      {/* ── Luxe Coins ── */}
      {tab === "Luxe Coins" && (
        <div className="space-y-5">
          {/* Balance card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            className="bg-gradient-to-br from-primary to-[#5d3a35] rounded-luxe p-8 text-cream"
          >
            <p className="text-secondary text-xs uppercase tracking-widest mb-2 flex items-center gap-2">
              <HiSparkles /> Your Luxe Coins Balance
            </p>
            <p className="font-display text-6xl text-secondary mb-1">
              {coins ? coins.coins : "—"}
            </p>
            <p className="text-cream/60 text-sm">
              = ₹{coins ? coins.rupeeValue.toFixed(2) : "0.00"} redeemable value
              {coins?.coins > 0 && <span className="text-secondary ml-2 font-medium">(min. 100 coins to redeem)</span>}
            </p>
            <div className="grid grid-cols-3 gap-4 mt-6 text-center">
              {[
                { label: "Per Order", value: "1 coin/₹10" },
                { label: "Per Review", value: "50 coins" },
                { label: "Coin Value", value: "₹0.10 each" },
              ].map(({ label, value }) => (
                <div key={label} className="bg-white/10 rounded-xl py-3 px-2">
                  <p className="text-secondary font-semibold text-sm">{value}</p>
                  <p className="text-cream/60 text-xs mt-0.5">{label}</p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Coins log */}
          <div className="bg-white rounded-luxe shadow-luxe p-6">
            <h3 className="font-semibold text-primary mb-4">Transaction History</h3>
            {!coins || coins.log.length === 0 ? (
              <p className="text-primary/40 text-sm py-4 text-center">
                No transactions yet. Start shopping to earn Luxe Coins!
              </p>
            ) : (
              <div className="space-y-3">
                {coins.log.map((entry, i) => (
                  <div key={i} className="flex items-center justify-between py-2 border-b border-secondary/10 last:border-0">
                    <div>
                      <p className="text-sm text-primary font-medium">{entry.reason}</p>
                      <p className="text-xs text-primary/40">{new Date(entry.date).toLocaleDateString()}</p>
                    </div>
                    <span className={`font-semibold text-sm ${entry.type === "earned" ? "text-emerald-600" : "text-rose-500"}`}>
                      {entry.type === "earned" ? "+" : "-"}{entry.amount} coins
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Change Password ── */}
      {tab === "Change Password" && (
        <div className="bg-white rounded-luxe shadow-luxe p-6 md:p-8 max-w-md">
          <h2 className="font-semibold text-lg text-primary flex items-center gap-2 mb-5">
            <FiLock className="text-secondary" /> Change Password
          </h2>
          <form onSubmit={handleChangePassword} className="space-y-4">
            <input type="password" required placeholder="Current Password"
              value={passwordForm.currentPassword}
              onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border border-secondary/30 text-sm" />
            <input type="password" required placeholder="New Password (min 6 chars)"
              value={passwordForm.newPassword}
              minLength={6}
              onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border border-secondary/30 text-sm" />
            <button className="btn-luxe text-sm py-3 w-full">Update Password</button>
          </form>
        </div>
      )}
    </div>
  );
};

export default ProfilePage;
