import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { fetchWishlist } from "../redux/slices/wishlistSlice";
import ProductCard from "../components/product/ProductCard";

const WishlistPage = () => {
  const dispatch = useDispatch();
  const { items } = useSelector((state) => state.wishlist);
  const { isAuthenticated } = useSelector((state) => state.auth);

  useEffect(() => {
    if (isAuthenticated) dispatch(fetchWishlist());
  }, [dispatch, isAuthenticated]);

  if (!isAuthenticated) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-24 text-center">
        <h2 className="font-display text-2xl text-primary mb-4">Please login to view your wishlist</h2>
        <Link to="/login" className="btn-luxe">Login</Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-10 py-10">
      <p className="text-secondary uppercase tracking-[0.25em] text-xs font-semibold mb-2">Saved Picks</p>
      <h1 className="font-display text-4xl text-primary mb-8">Your Wishlist</h1>

      {items.length === 0 ? (
        <p className="text-primary/50 py-16 text-center">Your wishlist is empty. Start adding your favorite luxe finds!</p>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {items.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
};

export default WishlistPage;
