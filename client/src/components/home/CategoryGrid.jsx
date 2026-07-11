import { Link } from "react-router-dom";
import { motion } from "framer-motion";

const fallbackImages = {
  Fashion: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=400",
  "Beauty & Skincare": "https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=400",
  Accessories: "https://images.unsplash.com/photo-1591561954557-26941169b49e?w=400",
};

const CategoryGrid = ({ categories }) => {
  if (!categories?.length) return null;

  return (
    <section className="max-w-7xl mx-auto px-6 md:px-10 py-12">
      <p className="text-secondary uppercase tracking-[0.25em] text-xs font-semibold mb-2 text-center">
        Shop by
      </p>
      <h2 className="font-display text-3xl md:text-4xl text-primary text-center mb-10">
        Featured Collections
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        {categories.map((cat, i) => (
          <motion.div
            key={cat._id}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
          >
            <Link
              to={`/shop?category=${cat.slug}`}
              className="relative block h-64 rounded-luxe overflow-hidden group shadow-luxe"
            >
              <img
                src={cat.image || fallbackImages[cat.name] || fallbackImages.Fashion}
                alt={cat.name}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-primary/80 via-primary/10 to-transparent" />
              <div className="absolute bottom-5 left-5">
                <h3 className="font-display text-2xl text-cream">{cat.name}</h3>
                <span className="text-cream/80 text-sm border-b border-secondary">Explore Now</span>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  );
};

export default CategoryGrid;
