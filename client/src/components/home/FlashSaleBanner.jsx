import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { HiSparkles } from "react-icons/hi2";

const getTimeLeft = (target) => {
  const diff = target - Date.now();
  if (diff <= 0) return { h: 0, m: 0, s: 0 };
  return {
    h: Math.floor(diff / 3600000),
    m: Math.floor((diff % 3600000) / 60000),
    s: Math.floor((diff % 60000) / 1000),
  };
};

const Pad = ({ n }) => (
  <span className="inline-flex flex-col items-center">
    <span className="bg-primary text-secondary font-display text-2xl w-12 h-12 rounded-lg flex items-center justify-center font-bold">
      {String(n).padStart(2, "0")}
    </span>
  </span>
);

const FlashSaleBanner = () => {
  // Target: next midnight
  const [target] = useState(() => {
    const d = new Date();
    d.setHours(23, 59, 59, 0);
    return d.getTime();
  });
  const [time, setTime] = useState(getTimeLeft(target));

  useEffect(() => {
    const interval = setInterval(() => setTime(getTimeLeft(target)), 1000);
    return () => clearInterval(interval);
  }, [target]);

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="bg-gradient-to-r from-primary via-[#5d3a35] to-primary mx-4 md:mx-10 my-10 rounded-luxe overflow-hidden"
    >
      <div className="max-w-5xl mx-auto px-6 md:px-10 py-10 text-center text-cream">
        <p className="text-secondary uppercase tracking-[0.3em] text-xs font-semibold mb-2 flex items-center justify-center gap-2">
          <HiSparkles /> Limited Time Offer
        </p>
        <h2 className="font-display text-3xl md:text-4xl mb-2">Flash Sale Ends In</h2>
        <p className="text-cream/60 text-sm mb-6">Up to 30% off on selected luxury picks. Don't miss out!</p>

        <div className="flex items-center justify-center gap-3 mb-8">
          <Pad n={time.h} />
          <span className="font-display text-3xl text-secondary">:</span>
          <Pad n={time.m} />
          <span className="font-display text-3xl text-secondary">:</span>
          <Pad n={time.s} />
        </div>

        <Link
          to="/shop?sort=price_asc"
          className="inline-block bg-secondary text-primary px-8 py-3 rounded-full font-semibold hover:brightness-110 transition"
        >
          Shop The Sale
        </Link>
      </div>
    </motion.section>
  );
};

export default FlashSaleBanner;
