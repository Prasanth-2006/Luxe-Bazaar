import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { motion } from "framer-motion";
import { HiHeart, HiOutlineHeart } from "react-icons/hi";
import { FiStar, FiEye, FiShoppingBag } from "react-icons/fi";
import toast from "react-hot-toast";
import { addToCart } from "../../redux/slices/cartSlice";
import { toggleWishlist } from "../../redux/slices/wishlistSlice";
import { addRecentlyViewed } from "../../utils/recentlyViewed";

const badgeColors = {
  NEW: "bg-emerald-600",
  BESTSELLER: "bg-secondary text-primary",
  TRENDING: "bg-primary",
  HOT: "bg-rose-600",
  SALE: "bg-orange-600",
};

const ProductCard = ({ product, onQuickView }) => {
  const dispatch = useDispatch();
  const { isAuthenticated } = useSelector((state) => state.auth);
  const wishlist = useSelector((state) => state.wishlist.items);
  const isWishlisted = wishlist?.some((p) => p._id === product._id);

  const handleAddToCart = (e) => {
    e.preventDefault();
    if (!isAuthenticated) return toast.error("Please login to add items to bag");
    dispatch(addToCart({ productId: product._id, quantity: 1 }));
  };

  const handleWishlist = (e) => {
    e.preventDefault();
    if (!isAuthenticated) return toast.error("Please login to use wishlist");
    dispatch(toggleWishlist(product._id));
  };

  const handleQuickView = (e) => {
    e.preventDefault();
    if (onQuickView) onQuickView(product);
  };

  const price = product.discountPrice || product.price;
  const lowStock = product.stock > 0 && product.stock <= 5;

  return (
    <motion.div whileHover={{ y: -6 }} className="card-luxe overflow-hidden group relative">
      <Link
        to={`/product/${product.slug}`}
        onClick={() => addRecentlyViewed(product)}
      >
        <div className="relative overflow-hidden aspect-[4/5]">
          <img
            src={product.images?.[0]}
            alt={product.title}
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=700&fit=crop";
            }}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          />

          {/* Badge */}
          {product.badge && (
            <span className={`absolute top-3 left-3 text-[10px] uppercase tracking-wider text-white px-3 py-1 rounded-full font-medium ${badgeColors[product.badge] || "bg-primary"}`}>
              {product.badge}
            </span>
          )}

          {/* Low stock */}
          {lowStock && (
            <span className="absolute bottom-3 left-3 text-[10px] bg-rose-600 text-white px-2 py-0.5 rounded-full animate-pulse">
              Only {product.stock} left!
            </span>
          )}

          {/* Hover action overlay */}
          <div className="absolute inset-0 bg-primary/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-2">
            {onQuickView && (
              <button
                onClick={handleQuickView}
                className="w-10 h-10 rounded-full bg-white shadow-lg flex items-center justify-center hover:bg-secondary hover:text-primary transition transform -translate-y-4 group-hover:translate-y-0 duration-300"
                title="Quick View"
              >
                <FiEye size={16} />
              </button>
            )}
            <button
              onClick={handleAddToCart}
              className="w-10 h-10 rounded-full bg-white shadow-lg flex items-center justify-center hover:bg-secondary hover:text-primary transition transform -translate-y-4 group-hover:translate-y-0 duration-300 delay-75"
              title="Add to Cart"
            >
              <FiShoppingBag size={16} />
            </button>
          </div>

          {/* Wishlist */}
          <button
            onClick={handleWishlist}
            className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 flex items-center justify-center shadow-sm hover:scale-110 transition z-10"
          >
            {isWishlisted
              ? <HiHeart className="text-rose-600 text-lg" />
              : <HiOutlineHeart className="text-primary text-lg" />
            }
          </button>
        </div>

        <div className="p-4 pb-2">
          <p className="text-[11px] uppercase tracking-wider text-secondary font-medium">
            {product.category?.name}
          </p>
          <h3 className="font-medium text-primary mt-1 line-clamp-1 text-sm">{product.title}</h3>
          {product.ratingsCount > 0 && (
            <div className="flex items-center gap-1 mt-1 text-xs text-primary/60">
              <FiStar className="text-secondary fill-secondary" size={11} />
              {product.ratingsAverage} ({product.ratingsCount})
            </div>
          )}
          <div className="flex items-center gap-2 mt-2">
            <span className="font-semibold text-primary">₹{price}</span>
            {product.discountPrice > 0 && (
              <>
                <span className="text-xs text-primary/40 line-through">₹{product.price}</span>
                <span className="text-xs text-emerald-600 font-medium">{product.discountPercent}% OFF</span>
              </>
            )}
          </div>
        </div>
      </Link>

      <div className="px-4 pb-4">
        <button
          onClick={handleAddToCart}
          disabled={product.stock === 0}
          className="btn-luxe w-full text-sm py-2.5 disabled:opacity-50 disabled:cursor-not-allowed mt-2"
        >
          {product.stock === 0 ? "Out of Stock" : "Add To Cart"}
        </button>
      </div>
    </motion.div>
  );
};

export default ProductCard;
