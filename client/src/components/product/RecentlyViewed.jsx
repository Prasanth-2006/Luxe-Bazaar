import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import ProductCard from "../product/ProductCard";
import { getRecentlyViewed } from "../../utils/recentlyViewed";

const RecentlyViewed = () => {
  const [items, setItems] = useState([]);

  useEffect(() => {
    setItems(getRecentlyViewed());
  }, []);

  if (items.length === 0) return null;

  return (
    <section className="max-w-7xl mx-auto px-6 md:px-10 py-10">
      <div className="flex items-end justify-between mb-6">
        <div>
          <p className="text-secondary uppercase tracking-[0.25em] text-xs font-semibold mb-1">Your Journey</p>
          <h2 className="font-display text-3xl text-primary">Recently Viewed</h2>
        </div>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {items.slice(0, 5).map((product, i) => (
          <motion.div
            key={product._id}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.05 }}
          >
            <ProductCard product={product} />
          </motion.div>
        ))}
      </div>
    </section>
  );
};

export default RecentlyViewed;
