import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { motion } from "framer-motion";
import { FiStar, FiMinus, FiPlus, FiBell, FiCheck, FiCamera } from "react-icons/fi";
import { HiHeart, HiOutlineHeart } from "react-icons/hi";
import { HiSparkles } from "react-icons/hi2";
import toast from "react-hot-toast";
import { getProductBySlugApi } from "../services/productService";
import {
  getProductReviewsApi, createReviewApi,
  subscribeStockApi, checkStockSubscriptionApi,
} from "../services/shopService";
import { addToCart } from "../redux/slices/cartSlice";
import { toggleWishlist } from "../redux/slices/wishlistSlice";
import ProductSection from "../components/home/ProductSection";
import { addRecentlyViewed } from "../utils/recentlyViewed";

const ProductDetailPage = () => {
  const { slug } = useParams();
  const dispatch = useDispatch();
  const { isAuthenticated, user } = useSelector((s) => s.auth);
  const wishlist = useSelector((s) => s.wishlist.items);

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [activeImage, setActiveImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState("");
  const [loading, setLoading] = useState(true);
  const [subscribed, setSubscribed] = useState(false);
  const [subscribing, setSubscribing] = useState(false);

  // Review form state
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: "" });
  const [reviewImages, setReviewImages] = useState([]);
  const [reviewImagePreviews, setReviewImagePreviews] = useState([]);
  const [submittingReview, setSubmittingReview] = useState(false);

  const isWishlisted = wishlist?.some((p) => p._id === product?._id);

  // Unique sizes from variants
  const sizes = [...new Set(product?.variants?.map((v) => v.size).filter(Boolean))];
  const selectedVariant = product?.variants?.find((v) => v.size === selectedSize);
  const availableStock = selectedSize
    ? (selectedVariant?.stock ?? 0)
    : (product?.stock ?? 0);

  const loadProduct = async () => {
    setLoading(true);
    try {
      const res = await getProductBySlugApi(slug);
      const p = res.data.product;
      setProduct(p);
      setRelated(res.data.related);
      setActiveImage(0);
      setSelectedSize("");
      addRecentlyViewed(p);
      const revRes = await getProductReviewsApi(p._id);
      setReviews(revRes.data.reviews);
      // Check stock subscription
      if (isAuthenticated && p.stock === 0) {
        const sub = await checkStockSubscriptionApi(p._id);
        setSubscribed(sub.data.subscribed);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProduct();
    window.scrollTo(0, 0);
  }, [slug]);

  const handleAddToCart = () => {
    if (!isAuthenticated) return toast.error("Please login to add items to bag");
    if (sizes.length > 0 && !selectedSize) return toast.error("Please select a size");
    if (availableStock === 0) return toast.error("Out of stock");
    dispatch(addToCart({ productId: product._id, quantity, size: selectedSize }));
  };

  const handleWishlist = () => {
    if (!isAuthenticated) return toast.error("Please login to use wishlist");
    dispatch(toggleWishlist(product._id));
  };

  const handleNotifyMe = async () => {
    if (!isAuthenticated) return toast.error("Please login first");
    setSubscribing(true);
    try {
      await subscribeStockApi(product._id, user.email);
      setSubscribed(true);
      toast.success("We'll notify you when it's back in stock!");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to subscribe");
    } finally {
      setSubscribing(false);
    }
  };

  const handleImageSelect = (e) => {
    const files = Array.from(e.target.files).slice(0, 3);
    setReviewImages(files);
    setReviewImagePreviews(files.map((f) => URL.createObjectURL(f)));
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) return toast.error("Please login to write a review");
    if (!reviewForm.comment.trim()) return toast.error("Please write a comment");
    setSubmittingReview(true);
    try {
      // Convert images to base64 strings for demo (in production use /api/upload)
      const imageUrls = reviewImagePreviews;
      await createReviewApi(product._id, { ...reviewForm, images: imageUrls });
      toast.success("Review submitted! +50 Luxe Coins earned 🪙");
      setReviewForm({ rating: 5, comment: "" });
      setReviewImages([]);
      setReviewImagePreviews([]);
      loadProduct();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to submit review");
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) return (
    <div className="max-w-7xl mx-auto px-4 md:px-10 py-16">
      <div className="grid md:grid-cols-2 gap-10">
        <div className="aspect-square rounded-luxe bg-white/60 animate-pulse" />
        <div className="space-y-4">
          {[1,2,3,4].map(i => <div key={i} className="h-8 bg-white/60 rounded-full animate-pulse" />)}
        </div>
      </div>
    </div>
  );
  if (!product) return <div className="text-center py-32 text-primary/50">Product not found.</div>;

  const price = product.discountPrice || product.price;

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-10 py-10">
      {/* Breadcrumb */}
      <p className="text-xs text-primary/40 mb-6">
        <Link to="/" className="hover:text-secondary">Home</Link> /{" "}
        <Link to="/shop" className="hover:text-secondary">Shop</Link> /{" "}
        <Link to={`/shop?category=${product.category?.slug}`} className="hover:text-secondary">
          {product.category?.name}
        </Link> / {product.title}
      </p>

      <div className="grid md:grid-cols-2 gap-10 lg:gap-16">
        {/* Images */}
        <div>
          <div className="aspect-square rounded-luxe overflow-hidden shadow-luxe mb-4 bg-[#F1EAE0]">
            <img
              src={product.images[activeImage]}
              alt={product.title}
              onError={(e) => { e.target.onerror = null; e.target.src = "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=700&fit=crop"; }}
              className="w-full h-full object-cover transition-all duration-500"
            />
          </div>
          <div className="flex gap-3 flex-wrap">
            {product.images.map((img, i) => (
              <button
                key={i}
                onClick={() => setActiveImage(i)}
                className={`w-20 h-20 rounded-xl overflow-hidden border-2 transition ${activeImage === i ? "border-secondary shadow-lg" : "border-transparent opacity-70 hover:opacity-100"}`}
              >
                <img
                  src={img}
                  alt=""
                  onError={(e) => { e.target.onerror = null; e.target.src = "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=700&fit=crop"; }}
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
        </div>

        {/* Details */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            <p className="text-secondary uppercase tracking-wider text-xs font-semibold">
              {product.category?.name}
            </p>
            {product.brand?.name && (
              <span className="text-primary/30 text-xs">• {product.brand.name}</span>
            )}
          </div>

          <h1 className="font-display text-3xl md:text-4xl text-primary mb-3">{product.title}</h1>

          {product.ratingsCount > 0 && (
            <div className="flex items-center gap-2 mb-4">
              <div className="flex text-secondary">
                {Array.from({ length: 5 }).map((_, i) => (
                  <FiStar key={i} size={14} className={i < Math.round(product.ratingsAverage) ? "fill-secondary" : ""} />
                ))}
              </div>
              <span className="text-sm text-primary/60">
                {product.ratingsAverage} ({product.ratingsCount} reviews)
              </span>
            </div>
          )}

          {/* Price */}
          <div className="flex items-center gap-3 mb-5">
            <span className="text-3xl font-semibold text-primary">₹{price}</span>
            {product.discountPrice > 0 && (
              <>
                <span className="text-lg text-primary/40 line-through">₹{product.price}</span>
                <span className="bg-emerald-100 text-emerald-700 text-xs px-3 py-1 rounded-full font-semibold">
                  {product.discountPercent}% OFF
                </span>
              </>
            )}
          </div>
          <p className="text-primary/70 leading-relaxed mb-6 text-sm">{product.description}</p>

          {/* Coins earn info */}
          <div className="flex items-center gap-2 text-xs text-primary/50 bg-secondary/10 rounded-full px-4 py-2 mb-5 w-fit">
            <HiSparkles className="text-secondary" />
            Earn <span className="font-semibold text-primary mx-1">{Math.floor(price * 0.1)}</span> Luxe Coins on this purchase
          </div>

          {/* Size Selector */}
          {sizes.length > 0 && (
            <div className="mb-5">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-semibold text-primary">Size</p>
                {selectedSize && selectedVariant && (
                  <p className="text-xs text-primary/50">
                    {selectedVariant.stock > 0
                      ? `${selectedVariant.stock} available`
                      : <span className="text-rose-500">Out of stock in this size</span>}
                  </p>
                )}
              </div>
              <div className="flex gap-2 flex-wrap">
                {sizes.map((s) => {
                  const v = product.variants.find((vv) => vv.size === s);
                  const outOfStock = v && v.stock === 0;
                  return (
                    <button
                      key={s}
                      disabled={outOfStock}
                      onClick={() => setSelectedSize(s)}
                      className={`px-4 py-2 rounded-full border text-sm font-medium transition relative ${
                        selectedSize === s
                          ? "bg-primary text-cream border-primary"
                          : outOfStock
                          ? "border-primary/20 text-primary/30 cursor-not-allowed line-through"
                          : "border-primary/30 hover:border-secondary hover:text-secondary"
                      }`}
                    >
                      {s}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quantity + Actions */}
          {availableStock > 0 ? (
            <>
              {availableStock <= 5 && (
                <p className="text-xs text-rose-600 font-medium mb-3 animate-pulse">
                  🔥 Only {availableStock} left — selling fast!
                </p>
              )}
              <div className="flex items-center gap-4 mb-5">
                <div className="flex items-center gap-3 border border-primary/20 rounded-full px-4 py-2">
                  <button onClick={() => setQuantity((q) => Math.max(1, q - 1))}><FiMinus size={13} /></button>
                  <span className="w-6 text-center text-sm font-medium">{quantity}</span>
                  <button onClick={() => setQuantity((q) => Math.min(availableStock, q + 1))}><FiPlus size={13} /></button>
                </div>
                <p className="text-xs text-primary/40">{availableStock} available</p>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={handleAddToCart}
                  className="btn-luxe flex-1 py-3.5"
                >
                  Add to Bag
                </button>
                <button
                  onClick={handleWishlist}
                  className="w-14 h-14 rounded-full border border-primary/20 flex items-center justify-center hover:border-secondary transition shrink-0"
                >
                  {isWishlisted
                    ? <HiHeart className="text-rose-500 text-xl" />
                    : <HiOutlineHeart className="text-primary text-xl" />}
                </button>
              </div>
            </>
          ) : (
            <div className="space-y-3">
              <div className="bg-rose-50 border border-rose-200 text-rose-600 text-sm px-4 py-3 rounded-xl">
                This item is currently out of stock.
              </div>
              {subscribed ? (
                <div className="flex items-center gap-2 text-sm text-emerald-600 bg-emerald-50 px-4 py-3 rounded-xl">
                  <FiCheck /> You'll be notified when it's back in stock!
                </div>
              ) : (
                <button
                  onClick={handleNotifyMe}
                  disabled={subscribing}
                  className="flex items-center gap-2 btn-luxe-outline w-full justify-center py-3.5"
                >
                  <FiBell size={16} />
                  {subscribing ? "Subscribing..." : "Notify Me When Back In Stock"}
                </button>
              )}
              <button onClick={handleWishlist} className="flex items-center gap-2 w-full justify-center text-sm text-primary/60 hover:text-secondary transition">
                {isWishlisted ? <HiHeart className="text-rose-500" /> : <HiOutlineHeart />}
                {isWishlisted ? "Saved to Wishlist" : "Add to Wishlist"}
              </button>
            </div>
          )}

          {product.material && (
            <p className="text-xs text-primary/40 mt-5 border-t border-secondary/20 pt-4">
              Material: {product.material}
            </p>
          )}
        </div>
      </div>

      {/* Reviews Section */}
      <div className="mt-16 max-w-3xl">
        <h2 className="font-display text-3xl text-primary mb-8">Customer Reviews</h2>

        {/* Write a Review */}
        <div className="bg-white rounded-luxe shadow-luxe p-6 mb-8">
          <p className="font-semibold mb-1 text-primary">Write a Review</p>
          <p className="text-xs text-secondary mb-4 flex items-center gap-1">
            <HiSparkles /> Earn 50 Luxe Coins for your review!
          </p>

          <form onSubmit={handleSubmitReview} className="space-y-4">
            {/* Star rating */}
            <div className="flex gap-1 text-2xl">
              {[1, 2, 3, 4, 5].map((r) => (
                <button
                  type="button"
                  key={r}
                  onClick={() => setReviewForm({ ...reviewForm, rating: r })}
                  className="transition hover:scale-110"
                >
                  <FiStar
                    className={r <= reviewForm.rating
                      ? "fill-secondary text-secondary"
                      : "text-primary/20"}
                  />
                </button>
              ))}
            </div>

            <textarea
              required
              value={reviewForm.comment}
              onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
              placeholder="Share your experience with this product..."
              className="w-full border border-secondary/30 rounded-xl p-4 text-sm focus:outline-none focus:ring-2 focus:ring-secondary resize-none"
              rows={3}
            />

            {/* Photo upload */}
            <div>
              <label className="flex items-center gap-2 text-sm text-primary/60 cursor-pointer hover:text-secondary transition w-fit">
                <FiCamera size={16} />
                Add Photos (up to 3)
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={handleImageSelect}
                />
              </label>
              {reviewImagePreviews.length > 0 && (
                <div className="flex gap-3 mt-3">
                  {reviewImagePreviews.map((src, i) => (
                    <div key={i} className="relative">
                      <img src={src} alt="" className="w-20 h-20 rounded-xl object-cover border border-secondary/30" />
                      <button
                        type="button"
                        onClick={() => {
                          setReviewImages((prev) => prev.filter((_, j) => j !== i));
                          setReviewImagePreviews((prev) => prev.filter((_, j) => j !== i));
                        }}
                        className="absolute -top-2 -right-2 w-5 h-5 bg-rose-500 text-white rounded-full text-xs flex items-center justify-center"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button disabled={submittingReview} className="btn-luxe text-sm py-2.5">
              {submittingReview ? "Submitting..." : "Submit Review"}
            </button>
          </form>
        </div>

        {/* Review list */}
        {reviews.length === 0 ? (
          <p className="text-primary/40 text-sm text-center py-8">No reviews yet. Be the first to review this product!</p>
        ) : (
          <div className="space-y-4">
            {reviews.map((r) => (
              <motion.div
                key={r._id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white p-5 rounded-luxe shadow-sm"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-secondary/20 flex items-center justify-center text-secondary font-semibold text-sm">
                      {r.user?.name?.[0] || "U"}
                    </div>
                    <p className="font-medium text-sm text-primary">{r.user?.name}</p>
                  </div>
                  <div className="flex text-secondary">
                    {Array.from({ length: r.rating }).map((_, i) => (
                      <FiStar key={i} size={12} className="fill-secondary" />
                    ))}
                  </div>
                </div>
                <p className="text-sm text-primary/70 leading-relaxed">{r.comment}</p>
                {r.images?.length > 0 && (
                  <div className="flex gap-2 mt-3">
                    {r.images.map((img, i) => (
                      <img key={i} src={img} alt="" className="w-16 h-16 rounded-lg object-cover border border-secondary/20" />
                    ))}
                  </div>
                )}
                <p className="text-xs text-primary/30 mt-2">{new Date(r.createdAt).toLocaleDateString()}</p>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      <ProductSection title="You May Also Like" subtitle="Related Products" products={related} />
    </div>
  );
};

export default ProductDetailPage;
