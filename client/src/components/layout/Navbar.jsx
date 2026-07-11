import { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { motion, AnimatePresence } from "framer-motion";
import { HiOutlineHeart, HiOutlineShoppingBag, HiOutlineSearch, HiOutlineMenu, HiX } from "react-icons/hi";
import { FiUser, FiChevronDown } from "react-icons/fi";
import { logout } from "../../redux/slices/authSlice";
import { openDrawer } from "../../redux/slices/cartSlice";
import NotificationBell from "../ui/NotificationBell";

const navLinks = [
  { name: "Home", path: "/" },
  { name: "Shop", path: "/shop" },
  { name: "Beauty", path: "/shop?category=beauty-skincare" },
  { name: "Fashion", path: "/shop?category=fashion" },
  { name: "Wishlist", path: "/wishlist" },
];

const Navbar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const { items: cartItems } = useSelector((state) => state.cart);
  const { items: wishlistItems } = useSelector((state) => state.wishlist);
  const [profileOpen, setProfileOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const profileRef = useRef(null);

  const cartCount = cartItems?.reduce((sum, i) => sum + i.quantity, 0) || 0;
  const wishlistCount = wishlistItems?.length || 0;

  useEffect(() => {
    const handler = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`/shop?keyword=${encodeURIComponent(searchTerm)}`);
      setSearchOpen(false);
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FDFBF8]/95 backdrop-blur-md border-b border-secondary/20">
      <nav className="max-w-7xl mx-auto px-4 md:px-8 py-3 flex items-center justify-between gap-4">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-3 shrink-0">
          <div className="w-12 h-12 rounded-full border-2 border-secondary flex items-center justify-center font-display text-2xl text-secondary">
            LB
          </div>
          <div className="leading-tight">
            <p className="text-xs tracking-[0.3em] text-primary/60 font-body">THE</p>
            <h1 className="font-display text-2xl text-primary -mt-1">
              Luxe <span className="text-secondary italic">Bazaar</span>
            </h1>
            <p className="text-[10px] tracking-[0.2em] text-primary/50">✦ EVERYDAY LUXE FINDS ✦</p>
          </div>
        </Link>

        {/* Desktop Nav Links */}
        <ul className="hidden lg:flex items-center gap-8 font-medium text-primary/90">
          {navLinks.map((link) => (
            <li key={link.name}>
              <Link to={link.path} className="relative group">
                {link.name}
                <span className="absolute -bottom-1 left-0 w-0 h-[2px] bg-secondary transition-all duration-300 group-hover:w-full" />
              </Link>
            </li>
          ))}
        </ul>

        {/* Right Icons */}
        <div className="flex items-center gap-2 md:gap-3">
          <button
            onClick={() => setSearchOpen(!searchOpen)}
            className="w-10 h-10 rounded-full bg-white shadow-sm flex items-center justify-center hover:bg-secondary/10 transition"
          >
            <HiOutlineSearch className="text-lg text-primary" />
          </button>

          <NotificationBell />

          <Link
            to="/wishlist"
            className="relative w-10 h-10 rounded-full bg-white shadow-sm flex items-center justify-center hover:bg-secondary/10 transition"
          >
            <HiOutlineHeart className="text-lg text-primary" />
            {wishlistCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-primary text-cream text-[10px] w-5 h-5 rounded-full flex items-center justify-center">
                {wishlistCount}
              </span>
            )}
          </Link>

          <button
            onClick={() => dispatch(openDrawer())}
            className="relative w-10 h-10 rounded-full bg-white shadow-sm flex items-center justify-center hover:bg-secondary/10 transition"
          >
            <HiOutlineShoppingBag className="text-lg text-primary" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-primary text-cream text-[10px] w-5 h-5 rounded-full flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </button>

          {isAuthenticated ? (
            <div className="relative" ref={profileRef}>
              <button
                onClick={() => setProfileOpen(!profileOpen)}
                className="flex items-center gap-1 bg-primary text-cream pl-4 pr-3 py-2 rounded-full text-sm font-medium"
              >
                Hi, {user?.name?.split(" ")[0] || "User"}
                <FiUser className="ml-1" />
                <FiChevronDown className={`transition-transform ${profileOpen ? "rotate-180" : ""}`} />
              </button>
              <AnimatePresence>
                {profileOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-luxe py-2 z-50"
                  >
                    <p className="px-4 py-2 text-xs text-primary/50 border-b">{user?.email}</p>
                    <Link to="/profile" className="block px-4 py-2.5 text-sm hover:bg-background" onClick={() => setProfileOpen(false)}>My Profile</Link>
                    <Link to="/orders" className="block px-4 py-2.5 text-sm hover:bg-background" onClick={() => setProfileOpen(false)}>My Orders</Link>
                    <Link to="/checkout" className="block px-4 py-2.5 text-sm hover:bg-background" onClick={() => setProfileOpen(false)}>Checkout</Link>
                    <Link to="/wishlist" className="block px-4 py-2.5 text-sm hover:bg-background" onClick={() => setProfileOpen(false)}>My Wishlist</Link>
                    {(user?.role === "admin") && (
                      <Link to="/admin" className="block px-4 py-2.5 text-sm hover:bg-background" onClick={() => setProfileOpen(false)}>Admin Dashboard</Link>
                    )}
                    {(user?.role === "seller") && (
                      <Link to="/seller" className="block px-4 py-2.5 text-sm hover:bg-background" onClick={() => setProfileOpen(false)}>Seller Dashboard</Link>
                    )}
                    <button
                      onClick={() => { dispatch(logout()); setProfileOpen(false); navigate("/"); }}
                      className="block w-full text-left px-4 py-2.5 text-sm text-red-600 hover:bg-background"
                    >
                      Logout
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <Link to="/login" className="btn-luxe text-sm py-2.5">
              Login
            </Link>
          )}

          <button className="lg:hidden w-10 h-10 flex items-center justify-center" onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? <HiX className="text-2xl text-primary" /> : <HiOutlineMenu className="text-2xl text-primary" />}
          </button>
        </div>
      </nav>

      {/* Search bar dropdown */}
      <AnimatePresence>
        {searchOpen && (
          <motion.form
            onSubmit={handleSearch}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-secondary/20 bg-white"
          >
            <div className="max-w-3xl mx-auto px-4 py-4">
              <input
                autoFocus
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search luxury finds..."
                className="w-full px-5 py-3 rounded-full border border-secondary/30 focus:outline-none focus:ring-2 focus:ring-secondary"
              />
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="lg:hidden overflow-hidden bg-white border-t border-secondary/20"
          >
            <ul className="flex flex-col p-4 gap-3">
              {navLinks.map((link) => (
                <li key={link.name}>
                  <Link to={link.path} onClick={() => setMobileOpen(false)} className="block py-2 font-medium text-primary">
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Navbar;
