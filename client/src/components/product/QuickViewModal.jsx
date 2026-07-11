import { useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { HiX } from "react-icons/hi";
import { FiPlus, FiMinus, FiStar } from "react-icons/fi";
import { HiHeart, HiOutlineHeart } from "react-icons/hi";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import { addToCart } from "../../redux/slices/cartSlice";
import { toggleWishlist } from "../../redux/slices/wishlistSlice";

const QuickViewModal = ({ product, onClose }) => {
  const dispatch = useDispatch();
  const { isAuthenticated } = useSelector((s) => s.auth);
  const wishlist = useSelector((s) => s.wishlist.items);
  const [qty, setQty] = useState(1);
  const [activeImg, setActiveImg] = useState(0);

  const isWishlisted = wishlist?.some((p) => p._id === product?._id);

  const handleAddToCart = () => {
    if (!isAuthenticated) return toast.error("Please login to add items to bag");
    dispatch(addToCart({ productId: product._id, quantity: qty }));
    onClose();
  };

  const handleWishlist = () => {
    if (!isAuthenticated) return toast.error("Please login to use wishlist");
    dispatch(toggleWishlist(product._id));
  };

  return (
    <AnimatePresence>
      {product && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 z-50 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 20 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="fixed z-50 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[95vw] max-w-3xl bg-cream rounded-luxe shadow-2xl overflow-hidden"
          >
            <button
              onClick={onClose}
              className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-white shadow flex items-center justify-center"
            >
              <HiX className="text-primary" />
            </button>

            <div className="grid md:grid-cols-2">
              {/* Images */}
              <div className="bg-[#F1EAE0]">
                <div className="aspect-square overflow-hidden">
                  <img
                    src={product.images?.[activeImg]}
                    alt={product.title}
                    onError={(e) => { e.target.onerror = null; e.target.src = "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=700&fit=crop"; }}
                    className="w-full h-full object-cover"
                  />
                </div>
                {product.images?.length > 1 && (
                  <div className="flex gap-2 p-3">
                    {product.images.map((img, i) => (
                      <button
                        key={i}
                        onClick={() => setActiveImg(i)}
                        className={`w-14 h-14 rounded-lg overflow-hidden border-2 transition ${activeImg === i ? "border-secondary" : "border-transparent"}`}
                      >
                        <img src={img} alt="" className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Details */}
              <div className="p-6 flex flex-col justify-between">
                <div>
                  <p className="text-secondary text-xs uppercase tracking-widest mb-1 font-semibold">
                    {product.category?.name}
                  </p>
                  <h2 className="font-display text-2xl text-primary mb-3">{product.title}</h2>

                  {product.ratingsAverage > 0 && (
                    <div className="flex items-center gap-1.5 mb-3 text-sm text-primary/60">
                      <div className="flex text-secondary">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <FiStar key={i} className={i < Math.round(product.ratingsAverage) ? "fill-secondary" : ""} size={13} />
                        ))}
                      </div>
                      {product.ratingsAverage} ({product.ratingsCount} reviews)
                    </div>
                  )}

                  <div className="flex items-center gap-3 mb-4">
                    <span className="text-2xl font-semibold text-primary">
                      ₹{product.discountPrice || product.price}
                    </span>
                    {product.discountPrice > 0 && (
                      <>
                        <span className="text-primary/40 line-through text-sm">₹{product.price}</span>
                        <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full font-medium">
                          {product.discountPercent}% OFF
                        </span>
                      </>
                    )}
                  </div>

                  <p className="text-sm text-primary/60 leading-relaxed mb-5 line-clamp-3">
                    {product.description}
                  </p>

                  {/* Stock indicator */}
                  {product.stock > 0 && product.stock <= 10 && (
                    <p className="text-xs text-rose-600 font-medium mb-3 animate-pulse">
                      🔥 Only {product.stock} left in stock!
                    </p>
                  )}
                </div>

                <div className="space-y-3">
                  {/* Quantity */}
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-3 border border-primary/20 rounded-full px-4 py-2">
                      <button onClick={() => setQty((q) => Math.max(1, q - 1))}><FiMinus size={13} /></button>
                      <span className="w-5 text-center text-sm">{qty}</span>
                      <button onClick={() => setQty((q) => Math.min(product.stock, q + 1))}><FiPlus size={13} /></button>
                    </div>
                    <span className="text-xs text-primary/40">{product.stock} available</span>
                  </div>

                  <div className="flex gap-2">
                    <button onClick={handleAddToCart} disabled={product.stock === 0} className="btn-luxe flex-1 text-sm py-2.5">
                      Add to Bag
                    </button>
                    <button onClick={handleWishlist} className="w-12 h-12 rounded-full border border-primary/20 flex items-center justify-center shrink-0">
                      {isWishlisted
                        ? <HiHeart className="text-rose-500 text-xl" />
                        : <HiOutlineHeart className="text-primary text-xl" />
                      }
                    </button>
                  </div>

                  <Link
                    to={`/product/${product.slug}`}
                    onClick={onClose}
                    className="block text-center text-xs text-secondary underline"
                  >
                    View Full Details →
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default QuickViewModal;
