import { useEffect, useState, useCallback } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { FiFilter, FiX, FiSearch } from "react-icons/fi";
import { HiSparkles } from "react-icons/hi2";
import ProductCard from "../components/product/ProductCard";
import QuickViewModal from "../components/product/QuickViewModal";
import { getProductsApi, getCategoriesApi, getBrandsApi } from "../services/productService";

const sortOptions = [
  { value: "newest", label: "Newest First" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "rating", label: "Top Rated" },
  { value: "popularity", label: "Most Popular" },
];

const ShopPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [filterOpen, setFilterOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  // Read directly from URL on every render — this is the key fix
  const keyword = searchParams.get("keyword") || "";
  const category = searchParams.get("category") || "";
  const brand = searchParams.get("brand") || "";
  const minPrice = searchParams.get("minPrice") || "";
  const maxPrice = searchParams.get("maxPrice") || "";
  const rating = searchParams.get("rating") || "";
  const sort = searchParams.get("sort") || "newest";
  const page = Number(searchParams.get("page") || 1);

  useEffect(() => {
    getCategoriesApi().then((res) => setCategories(res.data.categories));
    getBrandsApi().then((res) => setBrands(res.data.brands));
  }, []);

  // Re-fetch whenever URL params change
  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const params = {};
        if (keyword) params.keyword = keyword;
        if (category) params.category = category;
        if (brand) params.brand = brand;
        if (minPrice) params.minPrice = minPrice;
        if (maxPrice) params.maxPrice = maxPrice;
        if (rating) params.rating = rating;
        if (sort) params.sort = sort;
        params.page = page;
        params.limit = 12;

        const res = await getProductsApi(params);
        setProducts(res.data.products);
        setPagination({ page: res.data.page, pages: res.data.pages, total: res.data.total });
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [keyword, category, brand, minPrice, maxPrice, rating, sort, page]);

  const setParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    // Only reset to page 1 when changing filters, NOT when changing the page itself
    if (key !== "page") next.delete("page");
    setSearchParams(next);
  };

  const resetFilters = () => setSearchParams({});

  const hasFilters = keyword || category || brand || minPrice || maxPrice || rating;

  return (
    <div className="min-h-screen">
      {/* Page header */}
      <div className="bg-[#F1EAE0] py-10 px-6 md:px-10 mb-8">
        <div className="max-w-7xl mx-auto">
          <h1 className="font-display text-4xl md:text-5xl text-primary mb-3">
            Shop The <span className="text-gradient-gold italic">Collection</span>
          </h1>
          <p className="text-primary/60 text-sm">
            {loading ? "Fetching luxury finds..." : `${pagination.total} products found`}
          </p>
          {/* Inline search bar */}
          <div className="mt-5 max-w-lg flex items-center bg-white rounded-full px-5 py-3 shadow-sm gap-3">
            <FiSearch className="text-secondary shrink-0" />
            <input
              type="text"
              defaultValue={keyword}
              placeholder="Search luxury finds..."
              onKeyDown={(e) => {
                if (e.key === "Enter") setParam("keyword", e.target.value);
              }}
              className="flex-1 bg-transparent text-sm outline-none placeholder:text-primary/40"
            />
          </div>
          {/* Quick category pills */}
          <div className="flex flex-wrap gap-2 mt-4">
            <button
              onClick={() => setParam("category", "")}
              className={`px-4 py-1.5 rounded-full text-xs font-medium border transition ${!category ? "bg-primary text-cream border-primary" : "border-primary/30 text-primary hover:border-secondary"}`}
            >
              All
            </button>
            {categories.map((cat) => (
              <button
                key={cat._id}
                onClick={() => setParam("category", cat.slug)}
                className={`px-4 py-1.5 rounded-full text-xs font-medium border transition ${category === cat.slug || category === cat._id ? "bg-primary text-cream border-primary" : "border-primary/30 text-primary hover:border-secondary"}`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-10 pb-16">
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setFilterOpen(!filterOpen)}
              className="lg:hidden flex items-center gap-2 border border-primary/30 px-4 py-2 rounded-full text-sm font-medium"
            >
              <FiFilter /> Filters {hasFilters && <span className="bg-secondary text-primary text-[10px] w-4 h-4 rounded-full flex items-center justify-center">!</span>}
            </button>
            {hasFilters && (
              <button onClick={resetFilters} className="text-xs text-secondary underline">
                Clear all
              </button>
            )}
          </div>
          <select
            value={sort}
            onChange={(e) => setParam("sort", e.target.value)}
            className="border border-primary/30 rounded-full px-4 py-2 text-sm focus:outline-none bg-white"
          >
            {sortOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>

        <div className="grid lg:grid-cols-[260px_1fr] gap-8">
          {/* Sidebar */}
          <AnimatePresence>
            {(filterOpen || true) && (
              <motion.aside
                initial={false}
                className={`${filterOpen ? "block" : "hidden"} lg:block`}
              >
                <div className="bg-white rounded-luxe p-6 shadow-luxe sticky top-24 space-y-6">
                  <div className="flex justify-between items-center lg:hidden">
                    <h3 className="font-semibold">Filters</h3>
                    <button onClick={() => setFilterOpen(false)}><FiX /></button>
                  </div>

                  {/* Category */}
                  <div>
                    <h4 className="font-semibold text-sm text-primary mb-3 flex items-center gap-2">
                      <HiSparkles className="text-secondary" /> Category
                    </h4>
                    <div className="space-y-1">
                      <label className="flex items-center gap-2 text-sm py-1 cursor-pointer">
                        <input type="radio" name="category" checked={!category} onChange={() => setParam("category", "")} className="accent-secondary" />
                        All Categories
                      </label>
                      {categories.map((cat) => (
                        <label key={cat._id} className="flex items-center gap-2 text-sm py-1 cursor-pointer">
                          <input
                            type="radio"
                            name="category"
                            checked={category === cat.slug || category === cat._id}
                            onChange={() => setParam("category", cat.slug)}
                            className="accent-secondary"
                          />
                          {cat.name}
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Brand */}
                  <div>
                    <h4 className="font-semibold text-sm text-primary mb-3">Brand</h4>
                    <div className="space-y-1">
                      <label className="flex items-center gap-2 text-sm py-1 cursor-pointer">
                        <input type="radio" name="brand" checked={!brand} onChange={() => setParam("brand", "")} className="accent-secondary" />
                        All Brands
                      </label>
                      {brands.map((b) => (
                        <label key={b._id} className="flex items-center gap-2 text-sm py-1 cursor-pointer">
                          <input
                            type="radio"
                            name="brand"
                            checked={brand === b.slug || brand === b._id}
                            onChange={() => setParam("brand", b.slug)}
                            className="accent-secondary"
                          />
                          {b.name}
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Price Range */}
                  <div>
                    <h4 className="font-semibold text-sm text-primary mb-3">Price Range</h4>
                    <div className="flex gap-2">
                      <input
                        type="number"
                        placeholder="Min ₹"
                        defaultValue={minPrice}
                        onBlur={(e) => setParam("minPrice", e.target.value)}
                        className="w-1/2 px-3 py-2 border border-secondary/30 rounded-lg text-sm focus:outline-none"
                      />
                      <input
                        type="number"
                        placeholder="Max ₹"
                        defaultValue={maxPrice}
                        onBlur={(e) => setParam("maxPrice", e.target.value)}
                        className="w-1/2 px-3 py-2 border border-secondary/30 rounded-lg text-sm focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Rating */}
                  <div>
                    <h4 className="font-semibold text-sm text-primary mb-3">Min Rating</h4>
                    <div className="space-y-1">
                      {[4, 3, 2].map((r) => (
                        <label key={r} className="flex items-center gap-2 text-sm py-1 cursor-pointer">
                          <input
                            type="radio"
                            name="rating"
                            checked={rating === String(r)}
                            onChange={() => setParam("rating", String(r))}
                            className="accent-secondary"
                          />
                          {"★".repeat(r)} & above
                        </label>
                      ))}
                    </div>
                  </div>

                  <button onClick={resetFilters} className="text-sm text-secondary underline">
                    Clear all filters
                  </button>
                </div>
              </motion.aside>
            )}
          </AnimatePresence>

          {/* Product Grid */}
          <div>
            {loading ? (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="h-96 bg-white/60 rounded-luxe animate-pulse" />
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="text-center py-24">
                <p className="text-4xl mb-4">🛍️</p>
                <p className="text-primary/50 mb-4">No products found matching your filters.</p>
                <button onClick={resetFilters} className="btn-luxe text-sm">Clear filters</button>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-5 md:gap-6">
                {products.map((product) => (
                  <ProductCard
                    key={product._id}
                    product={product}
                    onQuickView={() => setQuickViewProduct(product)}
                  />
                ))}
              </div>
            )}

            {pagination.pages > 1 && (
              <div className="flex justify-center gap-2 mt-12">
                {Array.from({ length: pagination.pages }).map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setParam("page", String(i + 1))}
                    className={`w-10 h-10 rounded-full text-sm font-medium transition ${
                      pagination.page === i + 1
                        ? "bg-primary text-cream shadow-luxe"
                        : "bg-white text-primary hover:bg-secondary/10"
                    }`}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <QuickViewModal product={quickViewProduct} onClose={() => setQuickViewProduct(null)} />
    </div>
  );
};

export default ShopPage;
