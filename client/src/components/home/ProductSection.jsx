import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import ProductCard from "../product/ProductCard";

const ProductSection = ({ title, subtitle, products, viewAllLink, onQuickView }) => {
  if (!products || products.length === 0) return null;

  return (
    <section className="max-w-7xl mx-auto px-6 md:px-10 py-12">
      <div className="flex items-end justify-between mb-8">
        <div>
          {subtitle && (
            <p className="text-secondary uppercase tracking-[0.25em] text-xs font-semibold mb-2">
              {subtitle}
            </p>
          )}
          <h2 className="font-display text-3xl md:text-4xl text-primary">{title}</h2>
        </div>
        {viewAllLink && (
          <Link
            to={viewAllLink}
            className="text-sm font-medium text-primary border-b border-secondary hover:text-secondary transition hidden sm:block"
          >
            View All →
          </Link>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 md:gap-6">
        {products.map((product, i) => (
          <motion.div
            key={product._id}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.05 }}
          >
            <ProductCard
              product={product}
              onQuickView={onQuickView ? () => onQuickView(product) : undefined}
            />
          </motion.div>
        ))}
      </div>

      {viewAllLink && (
        <div className="text-center mt-8 sm:hidden">
          <Link to={viewAllLink} className="btn-luxe-outline text-sm py-2.5">
            View All
          </Link>
        </div>
      )}
    </section>
  );
};

export default ProductSection;
