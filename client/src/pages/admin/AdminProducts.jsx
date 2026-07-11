import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FiPlus, FiTrash2, FiEdit2, FiX } from "react-icons/fi";
import {
  getProductsApi,
  createProductApi,
  updateProductApi,
  deleteProductApi,
  getCategoriesApi,
  getBrandsApi,
} from "../../services/productService";

const emptyForm = {
  title: "",
  description: "",
  images: "",
  category: "",
  brand: "",
  price: "",
  discountPrice: "",
  stock: "",
  badge: "",
  isFeatured: false,
};

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const loadData = async () => {
    const [prodRes, catRes, brandRes] = await Promise.all([
      getProductsApi({ limit: 100 }),
      getCategoriesApi(),
      getBrandsApi(),
    ]);
    setProducts(prodRes.data.products);
    setCategories(catRes.data.categories);
    setBrands(brandRes.data.brands);
  };

  useEffect(() => {
    loadData();
  }, []);

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
  };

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
        toast.success("Product updated");
      } else {
        await createProductApi(payload);
        toast.success("Product created");
      }
      resetForm();
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save product");
    }
  };

  const handleEdit = (product) => {
    setForm({
      title: product.title,
      description: product.description,
      images: product.images.join(", "),
      category: product.category?._id || "",
      brand: product.brand?._id || "",
      price: product.price,
      discountPrice: product.discountPrice,
      stock: product.stock,
      badge: product.badge || "",
      isFeatured: product.isFeatured,
    });
    setEditingId(product._id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this product?")) return;
    await deleteProductApi(id);
    toast.success("Product deleted");
    loadData();
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="font-display text-3xl text-primary">Manage Products</h1>
        <button onClick={() => { resetForm(); setShowForm(true); }} className="btn-luxe text-sm flex items-center gap-2">
          <FiPlus /> Add Product
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white rounded-luxe shadow-luxe p-6 mb-8 space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="font-semibold text-lg">{editingId ? "Edit Product" : "New Product"}</h2>
            <button type="button" onClick={resetForm}><FiX /></button>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <input required placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="px-4 py-2.5 border border-secondary/30 rounded-xl" />
            <input required placeholder="Image URLs (comma separated)" value={form.images} onChange={(e) => setForm({ ...form, images: e.target.value })} className="px-4 py-2.5 border border-secondary/30 rounded-xl" />
            <select required value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="px-4 py-2.5 border border-secondary/30 rounded-xl">
              <option value="">Select Category</option>
              {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
            <select value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} className="px-4 py-2.5 border border-secondary/30 rounded-xl">
              <option value="">Select Brand</option>
              {brands.map((b) => <option key={b._id} value={b._id}>{b.name}</option>)}
            </select>
            <input required type="number" placeholder="Price" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="px-4 py-2.5 border border-secondary/30 rounded-xl" />
            <input type="number" placeholder="Discount Price" value={form.discountPrice} onChange={(e) => setForm({ ...form, discountPrice: e.target.value })} className="px-4 py-2.5 border border-secondary/30 rounded-xl" />
            <input required type="number" placeholder="Stock" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} className="px-4 py-2.5 border border-secondary/30 rounded-xl" />
            <select value={form.badge} onChange={(e) => setForm({ ...form, badge: e.target.value })} className="px-4 py-2.5 border border-secondary/30 rounded-xl">
              <option value="">No Badge</option>
              <option value="NEW">NEW</option>
              <option value="BESTSELLER">BESTSELLER</option>
              <option value="TRENDING">TRENDING</option>
              <option value="HOT">HOT</option>
              <option value="SALE">SALE</option>
            </select>
          </div>
          <textarea required placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} className="w-full px-4 py-2.5 border border-secondary/30 rounded-xl" />
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={form.isFeatured} onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })} /> Mark as Featured
          </label>
          <button className="btn-luxe text-sm">{editingId ? "Update Product" : "Create Product"}</button>
        </form>
      )}

      <div className="bg-white rounded-luxe shadow-luxe overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-background text-left">
            <tr>
              <th className="p-4">Product</th>
              <th className="p-4">Category</th>
              <th className="p-4">Price</th>
              <th className="p-4">Stock</th>
              <th className="p-4">Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p._id} className="border-t border-secondary/10">
                <td className="p-4 flex items-center gap-3">
                  <img src={p.images[0]} alt="" className="w-10 h-10 rounded-lg object-cover" /> {p.title}
                </td>
                <td className="p-4">{p.category?.name}</td>
                <td className="p-4">₹{p.discountPrice || p.price}</td>
                <td className="p-4">{p.stock}</td>
                <td className="p-4 flex gap-3">
                  <button onClick={() => handleEdit(p)} className="text-blue-600"><FiEdit2 /></button>
                  <button onClick={() => handleDelete(p._id)} className="text-red-600"><FiTrash2 /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminProducts;
