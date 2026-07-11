import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { HiSparkles } from "react-icons/hi2";
import { FaTruckFast } from "react-icons/fa6";

const Hero = () => {
  return (
    <section className="bg-[#F1EAE0] overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 md:px-10 py-16 md:py-24 grid md:grid-cols-2 gap-12 items-center">
        <motion.div
          initial={{ opacity: 0, x: -40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7 }}
        >
          <span className="inline-block bg-primary text-cream text-xs px-4 py-1.5 rounded-full mb-4 tracking-wide">
            NEW DROP 2026 ✨
          </span>
          <p className="text-secondary uppercase tracking-[0.3em] text-xs font-semibold mb-3">
            Desi Luxe Marketplace
          </p>
          <h1 className="font-display text-5xl md:text-6xl text-primary leading-[1.05] mb-6">
            A Little Luxury<br />for Every <span className="text-gradient-gold italic">You</span>
          </h1>
          <p className="text-primary/70 max-w-md mb-8 leading-relaxed">
            Discover fashion, beauty, skincare and everyday luxuries curated for every mood, every style and every story.
          </p>
          <div className="flex flex-wrap gap-4">
            <Link to="/shop" className="btn-luxe">Shop Collection</Link>
            <Link to="/shop?category=beauty-skincare" className="btn-luxe-outline">Explore Beauty</Link>
          </div>
          <div className="flex gap-8 mt-10">
            <div className="flex items-center gap-2 text-sm text-primary/70">
              <FaTruckFast className="text-secondary text-lg" /> Free Shipping
            </div>
            <div className="flex items-center gap-2 text-sm text-primary/70">
              <HiSparkles className="text-secondary text-lg" /> Premium Brands
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="relative h-[460px] hidden md:block"
        >
          <img
            src="https://images.unsplash.com/photo-1483985988355-763728e1935b?w=500"
            alt="Luxury fashion"
            className="absolute top-0 right-10 w-64 h-80 object-cover rounded-luxe shadow-luxe rotate-3"
          />
          <img
            src="https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=400"
            alt="Beauty products"
            className="absolute bottom-10 left-0 w-52 h-52 object-cover rounded-luxe shadow-luxe -rotate-6 border-4 border-white"
          />
          <img
            src="https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=400"
            alt="Skincare"
            className="absolute bottom-0 right-0 w-48 h-48 object-cover rounded-luxe shadow-luxe rotate-6 border-4 border-white"
          />
          <span className="absolute top-6 left-0 bg-white px-4 py-2 rounded-full shadow-luxe text-xs font-medium flex items-center gap-1">
            <HiSparkles className="text-secondary" /> Premium Brands
          </span>
          <span className="absolute bottom-32 right-32 bg-white px-4 py-2 rounded-full shadow-luxe text-xs font-medium flex items-center gap-1">
            <FaTruckFast className="text-secondary" /> Free Shipping
          </span>
        </motion.div>
      </div>
    </section>
  );
};

export default Hero;
