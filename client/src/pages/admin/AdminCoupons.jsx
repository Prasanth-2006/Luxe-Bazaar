import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FiPlus, FiTrash2 } from "react-icons/fi";
import { getCouponsApi, createCouponApi, deleteCouponApi } from "../../services/shopService";

const emptyForm = {
  code: "",
  discountType: "percentage",
  discountValue: "",
  minOrderAmount: "",
  maxDiscount: "",
  expiresAt: "",
};

const AdminCoupons = () => {
  const [coupons, setCoupons] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [showForm, setShowForm] = useState(false);

  const loadCoupons = async () => {
    const res = await getCouponsApi();
    setCoupons(res.data.coupons);
  };

  useEffect(() => {
    loadCoupons();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await createCouponApi({
        ...form,
        discountValue: Number(form.discountValue),
        minOrderAmount: Number(form.minOrderAmount) || 0,
        maxDiscount: Number(form.maxDiscount) || 0,
      });
      toast.success("Coupon created");
      setForm(emptyForm);
      setShowForm(false);
      loadCoupons();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to create coupon");
    }
  };

  const handleDelete = async (id) => {
    await deleteCouponApi(id);
    toast.success("Coupon deleted");
    loadCoupons();
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="font-display text-3xl text-primary">Manage Coupons</h1>
        <button onClick={() => setShowForm(!showForm)} className="btn-luxe text-sm flex items-center gap-2">
          <FiPlus /> Add Coupon
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white rounded-luxe shadow-luxe p-6 mb-8 grid sm:grid-cols-2 gap-4">
          <input required placeholder="Coupon Code" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} className="px-4 py-2.5 border border-secondary/30 rounded-xl" />
          <select value={form.discountType} onChange={(e) => setForm({ ...form, discountType: e.target.value })} className="px-4 py-2.5 border border-secondary/30 rounded-xl">
            <option value="percentage">Percentage</option>
            <option value="flat">Flat Amount</option>
          </select>
          <input required type="number" placeholder="Discount Value" value={form.discountValue} onChange={(e) => setForm({ ...form, discountValue: e.target.value })} className="px-4 py-2.5 border border-secondary/30 rounded-xl" />
          <input type="number" placeholder="Min Order Amount" value={form.minOrderAmount} onChange={(e) => setForm({ ...form, minOrderAmount: e.target.value })} className="px-4 py-2.5 border border-secondary/30 rounded-xl" />
          <input type="number" placeholder="Max Discount" value={form.maxDiscount} onChange={(e) => setForm({ ...form, maxDiscount: e.target.value })} className="px-4 py-2.5 border border-secondary/30 rounded-xl" />
          <input required type="date" value={form.expiresAt} onChange={(e) => setForm({ ...form, expiresAt: e.target.value })} className="px-4 py-2.5 border border-secondary/30 rounded-xl" />
          <button className="btn-luxe text-sm sm:col-span-2">Create Coupon</button>
        </form>
      )}

      <div className="bg-white rounded-luxe shadow-luxe overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-background text-left">
            <tr>
              <th className="p-4">Code</th>
              <th className="p-4">Discount</th>
              <th className="p-4">Min Order</th>
              <th className="p-4">Expires</th>
              <th className="p-4">Action</th>
            </tr>
          </thead>
          <tbody>
            {coupons.map((c) => (
              <tr key={c._id} className="border-t border-secondary/10">
                <td className="p-4 font-medium">{c.code}</td>
                <td className="p-4">{c.discountType === "percentage" ? `${c.discountValue}%` : `₹${c.discountValue}`}</td>
                <td className="p-4">₹{c.minOrderAmount}</td>
                <td className="p-4">{new Date(c.expiresAt).toLocaleDateString()}</td>
                <td className="p-4"><button onClick={() => handleDelete(c._id)} className="text-red-600"><FiTrash2 /></button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminCoupons;
