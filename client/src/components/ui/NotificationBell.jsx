import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { motion, AnimatePresence } from "framer-motion";
import { FiBell, FiX, FiPackage, FiTrendingDown, FiShoppingBag, FiStar } from "react-icons/fi";
import { HiSparkles } from "react-icons/hi2";
import { Link } from "react-router-dom";
import {
  fetchNotifications,
  markAllNotificationsRead,
} from "../../redux/slices/notificationSlice";

const typeIcon = {
  price_drop:    <FiTrendingDown className="text-emerald-500" />,
  back_in_stock: <FiPackage className="text-blue-500" />,
  order_update:  <FiShoppingBag className="text-secondary" />,
  coins_earned:  <HiSparkles className="text-yellow-500" />,
};

const timeSince = (date) => {
  const diff = Math.floor((Date.now() - new Date(date)) / 1000);
  if (diff < 60)    return "just now";
  if (diff < 3600)  return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
};

const NotificationBell = () => {
  const dispatch = useDispatch();
  const { items, unreadCount } = useSelector((s) => s.notifications);
  const { isAuthenticated } = useSelector((s) => s.auth);
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (isAuthenticated) dispatch(fetchNotifications());
  }, [isAuthenticated, dispatch]);

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleOpen = () => {
    setOpen(!open);
    if (!open && unreadCount > 0) {
      dispatch(markAllNotificationsRead());
    }
  };

  if (!isAuthenticated) return null;

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={handleOpen}
        className="relative w-10 h-10 rounded-full bg-white shadow-sm flex items-center justify-center hover:bg-secondary/10 transition"
        aria-label="Notifications"
      >
        <FiBell className="text-lg text-primary" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-rose-500 text-white text-[10px] w-5 h-5 rounded-full flex items-center justify-center font-bold">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-luxe z-50 overflow-hidden"
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-secondary/20">
              <h3 className="font-semibold text-primary text-sm">Notifications</h3>
              <button onClick={() => setOpen(false)}>
                <FiX size={16} className="text-primary/50" />
              </button>
            </div>

            <div className="max-h-80 overflow-y-auto">
              {items.length === 0 ? (
                <div className="py-10 text-center text-primary/40 text-sm">
                  <FiBell className="mx-auto text-2xl mb-2 opacity-30" />
                  No notifications yet
                </div>
              ) : (
                items.map((n) => (
                  <div
                    key={n._id}
                    className={`flex gap-3 px-4 py-3 border-b border-secondary/10 hover:bg-background transition ${!n.read ? "bg-secondary/5" : ""}`}
                  >
                    <div className="mt-0.5 text-lg shrink-0">
                      {typeIcon[n.type] || <FiBell />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-primary">{n.title}</p>
                      <p className="text-xs text-primary/60 mt-0.5 leading-relaxed">{n.message}</p>
                      {n.productSlug && (
                        <Link
                          to={`/product/${n.productSlug}`}
                          onClick={() => setOpen(false)}
                          className="text-xs text-secondary underline mt-1 inline-block"
                        >
                          View Product →
                        </Link>
                      )}
                      <p className="text-[10px] text-primary/30 mt-1">{timeSince(n.createdAt)}</p>
                    </div>
                    {!n.read && (
                      <div className="w-2 h-2 rounded-full bg-secondary mt-1.5 shrink-0" />
                    )}
                  </div>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default NotificationBell;
