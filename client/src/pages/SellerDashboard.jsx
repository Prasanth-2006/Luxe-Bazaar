import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import {
  FiBox, FiShoppingBag, FiDollarSign, FiArrowLeft,
  FiPlus, FiTrash2, FiEdit2, FiX, FiEye
} from "react-icons/fi";
import { HiSparkles } from "react-icons/hi2";
import { getSellerStatsApi, getAllOrdersApi, updateOrderStatusApi } from "../services/shopService";
import {
  getProductsApi, createProductApi, updateProductApi,
  deleteProductApi, getCategoriesApi, getBrandsApi
} from "../services/productService";
import { useSelector } from "react-redux";

const emptyForm = {
  title: "", description: "", images: "", category: "",
  brand: "", price: "", discountPrice: "", stock: "",
  badge: "", isFeatured: false,
};

const StatCard = ({ icon: Icon, label, value, color }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className="bg-white rounded-luxe shadow-luxe p-6 flex items-center gap-4"
  >
    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-xl text-white ${color}`}>
      <Icon />
    </div>
    <div>
      <p className="text-sm text-primary/50">{label}</p>
      <p className="text-2xl font-semibold text-primary">{value ?? "—"}</p>
    </div>
  </motion.div>
);

const TABS = ["Dashboard", "My Products", "My Orders"];

const SellerDashboard = () => {
  const { user } = useSelector((s) => s.auth);
  const [tab, setTab] = useState("Dashboard");
  const [stats, setStats] = useState(null);

  // Products state
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [prodLoading, setProdLoading] = useState(false);

  // Orders state
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    getSellerStatsApi().then((r) => setStats(r.data.stats)).catch(console.error);
    getCategoriesApi().then((r) => setCategories(r.data.categories));
    getBrandsApi().then((r) => setBrands(r.data.brands));
  }, []);

  const loadProducts = async () => {
    setProdLoading(true);
    try {
      const res = await getProductsApi({ limit: 200 });
      // Filter to seller's own products
      setProducts(res.data.products.filter(
        (p) => !p.seller || p.seller === user?._id || p.seller?._id === user?._id
      ));
    } catch (e) { console.error(e); }
    setProdLoading(false);
  };

  const loadOrders = async () => {
    try {
      const res = await getAllOrdersApi({ limit: 100 });
      setOrders(res.data.orders);
    } catch (e) { console.error(e); }
  };

  useEffect(() => {
    if (tab === "My Products") loadProducts();
    if (tab === "My Orders") loadOrders();
  }, [tab]);

  const resetForm = () => { setForm(emptyForm); setEditingId(null); setShowForm(false); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      images: form.images.split(",").map((s) => s.trim()).filter(Boolean),
      price: Number(form.price),
      discountPrice: Number(form.discountPrice) || 0,
      stock: Number(form.stock),
    };
    try {
      if (editingId) {
        await updateProductApi(editingId, payload);
        toast.success("Product updated!");
      } else {
        await createProductApi(payload);
        toast.success("Product created!");
      }
      resetForm();
      loadProducts();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save product");
    }
  };

  const handleEdit = (p) => {
    setForm({
      title: p.title, description: p.description,
      images: p.images.join(", "),
      category: p.category?._id || "",
      brand: p.brand?._id || "",
      price: p.price, discountPrice: p.discountPrice || "",
      stock: p.stock, badge: p.badge || "", isFeatured: p.isFeatured,
    });
    setEditingId(p._id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this product?")) return;
    try {
      await deleteProductApi(id);
      toast.success("Product deleted");
      loadProducts();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed");
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await updateOrderStatusApi(id, { status });
      toast.success("Status updated");
      loadOrders();
    } catch (err) {
      toast.error("Failed to update status");
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-primary text-cream px-6 md:px-12 py-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div>
            <p className="text-secondary text-xs tracking-widest uppercase mb-1 flex items-center gap-1">
              <HiSparkles /> Seller Portal
            </p>
            <h1 className="font-display text-3xl">
              Welcome, <span className="text-secondary italic">{user?.name?.split(" ")[0]}</span>
            </h1>
          </div>
          <Link to="/" className="flex items-center gap-2 text-sm text-cream/70 hover:text-secondary transition">
            <FiArrowLeft /> Back to Store
          </Link>
        </div>
        {/* Tab bar */}
        <div className="max-w-7xl mx-auto mt-6 flex gap-2 flex-wrap">
          {TABS.map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-5 py-2 rounded-full text-sm font-medium transition ${
                tab === t ? "bg-secondary text-primary" : "bg-white/10 hover:bg-white/20"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-10 py-10">

        {/* ─── DASHBOARD TAB ─── */}
        {tab === "Dashboard" && (
          <div className="space-y-8">
            <div className="grid sm:grid-cols-3 gap-5">
              <StatCard icon={FiBox} label="My Products" value={stats?.totalProducts} color="bg-purple-500" />
              <StatCard icon={FiShoppingBag} label="Total Orders" value={stats?.totalOrders} color="bg-orange-500" />
              <StatCard icon={FiDollarSign} label="Total Revenue" value={stats ? `₹${stats.totalRevenue}` : null} color="bg-emerald-500" />
            </div>

            <div className="bg-white rounded-luxe shadow-luxe p-6">
              <h2 className="font-semibold text-lg text-primary mb-4">Quick Actions</h2>
              <div className="flex flex-wrap gap-3">
                <button onClick={() => { setTab("My Products"); setShowForm(true); }} className="btn-luxe text-sm flex items-center gap-2">
                  <FiPlus /> Add New Product
                </button>
                <button onClick={() => setTab("My Orders")} className="btn-luxe-outline text-sm flex items-center gap-2">
                  <FiShoppingBag /> View Orders
                </button>
              </div>
            </div>

            <div className="bg-white rounded-luxe shadow-luxe p-6">
              <h2 className="font-semibold text-lg text-primary mb-2">Tips for Sellers</h2>
              <ul className="space-y-2 text-sm text-primary/60 list-disc pl-4">
                <li>Use high-quality images (min 800×800px) for better conversions.</li>
                <li>Set realistic stock counts — products show "Only X left!" warning below 5.</li>
                <li>Products with a badge (NEW, TRENDING, HOT) appear in home page collections.</li>
                <li>Mark your best products as <strong>Featured</strong> to appear in the home hero section.</li>
              </ul>
            </div>
          </div>
        )}

        {/* ─── MY PRODUCTS TAB ─── */}
        {tab === "My Products" && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="font-display text-2xl text-primary">My Products</h2>
              <button
                onClick={() => { resetForm(); setShowForm(true); }}
                className="btn-luxe text-sm flex items-center gap-2"
              >
                <FiPlus /> Add Product
              </button>
            </div>

            {/* Product Form */}
            {showForm && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-luxe shadow-luxe p-6 mb-8"
              >
                <div className="flex justify-between items-center mb-5">
                  <h3 className="font-semibold text-lg">{editingId ? "Edit Product" : "Add New Product"}</h3>
                  <button onClick={resetForm}><FiX /></button>
                </div>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <input
                      required placeholder="Product Title"
                      value={form.title}
                      onChange={(e) => setForm({ ...form, title: e.target.value })}
                      className="px-4 py-2.5 border border-secondary/30 rounded-xl text-sm w-full"
                    />
                    <input
                      required
                      placeholder="Image URLs — comma separated (e.g. https://...jpg, https://...jpg)"
                      value={form.images}
                      onChange={(e) => setForm({ ...form, images: e.target.value })}
                      className="px-4 py-2.5 border border-secondary/30 rounded-xl text-sm w-full"
                    />
                    <select
                      required value={form.category}
                      onChange={(e) => setForm({ ...form, category: e.target.value })}
                      className="px-4 py-2.5 border border-secondary/30 rounded-xl text-sm"
                    >
                      <option value="">Select Category *</option>
                      {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
                    </select>
                    <select
                      value={form.brand}
                      onChange={(e) => setForm({ ...form, brand: e.target.value })}
                      className="px-4 py-2.5 border border-secondary/30 rounded-xl text-sm"
                    >
                      <option value="">Select Brand (optional)</option>
                      {brands.map((b) => <option key={b._id} value={b._id}>{b.name}</option>)}
                    </select>
                    <input
                      required type="number" min="0" placeholder="Original Price (₹)"
                      value={form.price}
                      onChange={(e) => setForm({ ...form, price: e.target.value })}
                      className="px-4 py-2.5 border border-secondary/30 rounded-xl text-sm"
                    />
                    <input
                      type="number" min="0" placeholder="Discount Price (₹) — leave blank for no discount"
                      value={form.discountPrice}
                      onChange={(e) => setForm({ ...form, discountPrice: e.target.value })}
                      className="px-4 py-2.5 border border-secondary/30 rounded-xl text-sm"
                    />
                    <input
                      required type="number" min="0" placeholder="Stock Quantity"
                      value={form.stock}
                      onChange={(e) => setForm({ ...form, stock: e.target.value })}
                      className="px-4 py-2.5 border border-secondary/30 rounded-xl text-sm"
                    />
                    <select
                      value={form.badge}
                      onChange={(e) => setForm({ ...form, badge: e.target.value })}
                      className="px-4 py-2.5 border border-secondary/30 rounded-xl text-sm"
                    >
                      <option value="">No Badge</option>
                      <option value="NEW">NEW</option>
                      <option value="BESTSELLER">BESTSELLER</option>
                      <option value="TRENDING">TRENDING</option>
                      <option value="HOT">HOT</option>
                      <option value="SALE">SALE</option>
                    </select>
                  </div>
                  <textarea
                    required placeholder="Product description..."
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    rows={3}
                    className="w-full px-4 py-2.5 border border-secondary/30 rounded-xl text-sm"
                  />
                  <label className="flex items-center gap-2 text-sm cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.isFeatured}
                      onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                      className="accent-secondary w-4 h-4"
                    />
                    Mark as Featured (shows in home page collections)
                  </label>
                  <div className="flex gap-3 pt-2">
                    <button type="submit" className="btn-luxe text-sm">
                      {editingId ? "Update Product" : "Create Product"}
                    </button>
                    <button type="button" onClick={resetForm} className="btn-luxe-outline text-sm">
                      Cancel
                    </button>
                  </div>
                </form>
              </motion.div>
            )}

            {/* Products Table */}
            {prodLoading ? (
              <div className="space-y-3">
                {[1,2,3].map((i) => <div key={i} className="h-16 bg-white rounded-xl animate-pulse" />)}
              </div>
            ) : products.length === 0 ? (
              <div className="text-center py-20 bg-white rounded-luxe shadow-luxe">
                <p className="text-4xl mb-3">📦</p>
                <p className="text-primary/50 mb-5">You haven't added any products yet.</p>
                <button onClick={() => setShowForm(true)} className="btn-luxe text-sm">
                  Add Your First Product
                </button>
              </div>
            ) : (
              <div className="bg-white rounded-luxe shadow-luxe overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-background text-left">
                    <tr>
                      <th className="p-4 font-semibold text-primary/70">Product</th>
                      <th className="p-4 font-semibold text-primary/70">Category</th>
                      <th className="p-4 font-semibold text-primary/70">Price</th>
                      <th className="p-4 font-semibold text-primary/70">Stock</th>
                      <th className="p-4 font-semibold text-primary/70">Badge</th>
                      <th className="p-4 font-semibold text-primary/70">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map((p) => (
                      <tr key={p._id} className="border-t border-secondary/10 hover:bg-background/50 transition">
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <img src={p.images[0]} alt="" className="w-12 h-12 rounded-xl object-cover" />
                            <div>
                              <p className="font-medium line-clamp-1">{p.title}</p>
                              {p.isFeatured && (
                                <span className="text-[10px] bg-secondary/20 text-primary px-2 py-0.5 rounded-full">Featured</span>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="p-4 text-primary/60">{p.category?.name}</td>
                        <td className="p-4">
                          <span className="font-medium">₹{p.discountPrice || p.price}</span>
                          {p.discountPercent > 0 && (
                            <span className="text-xs text-emerald-600 ml-1">({p.discountPercent}% off)</span>
                          )}
                        </td>
                        <td className="p-4">
                          <span className={p.stock <= 5 ? "text-rose-600 font-medium" : ""}>
                            {p.stock} {p.stock <= 5 && "⚠️"}
                          </span>
                        </td>
                        <td className="p-4">
                          {p.badge && (
                            <span className="text-[10px] bg-primary text-cream px-2 py-0.5 rounded-full">{p.badge}</span>
                          )}
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <Link to={`/product/${p.slug}`} target="_blank" className="text-primary/40 hover:text-primary transition" title="Preview">
                              <FiEye />
                            </Link>
                            <button onClick={() => handleEdit(p)} className="text-blue-500 hover:text-blue-700 transition" title="Edit">
                              <FiEdit2 />
                            </button>
                            <button onClick={() => handleDelete(p._id)} className="text-red-500 hover:text-red-700 transition" title="Delete">
                              <FiTrash2 />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ─── MY ORDERS TAB ─── */}
        {tab === "My Orders" && (
          <div>
            <h2 className="font-display text-2xl text-primary mb-6">My Orders</h2>
            {orders.length === 0 ? (
              <p className="text-primary/50 text-center py-20">No orders yet.</p>
            ) : (
              <div className="bg-white rounded-luxe shadow-luxe overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-background text-left">
                    <tr>
                      <th className="p-4 font-semibold text-primary/70">Order ID</th>
                      <th className="p-4 font-semibold text-primary/70">Customer</th>
                      <th className="p-4 font-semibold text-primary/70">Amount</th>
                      <th className="p-4 font-semibold text-primary/70">Payment</th>
                      <th className="p-4 font-semibold text-primary/70">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((o) => (
                      <tr key={o._id} className="border-t border-secondary/10 hover:bg-background/50 transition">
                        <td className="p-4 text-xs text-primary/50">{o._id.slice(-8)}...</td>
                        <td className="p-4">{o.user?.name}</td>
                        <td className="p-4 font-medium">₹{o.totalAmount}</td>
                        <td className="p-4 capitalize text-primary/60">{o.paymentMethod}</td>
                        <td className="p-4">
                          <select
                            value={o.status}
                            onChange={(e) => handleStatusChange(o._id, e.target.value)}
                            className="border border-secondary/30 rounded-lg px-3 py-1.5 text-sm capitalize bg-white"
                          >
                            {["pending","confirmed","packed","shipped","delivered","cancelled"].map((s) => (
                              <option key={s} value={s}>{s}</option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default SellerDashboard;
