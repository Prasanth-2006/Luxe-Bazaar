import { useState } from "react";
import { motion } from "framer-motion";
import { FiStar, FiMail, FiCheck } from "react-icons/fi";
import toast from "react-hot-toast";

const reviews = [
  { name: "Ananya R.", avatar: "A", text: "The quality feels genuinely premium and delivery was so fast. Luxe Bazaar is my new favourite!", rating: 5 },
  { name: "Priya M.", avatar: "P", text: "Loved the packaging and the skincare range glows on my skin. Will definitely reorder.", rating: 5 },
  { name: "Kavya S.", avatar: "K", text: "Beautiful curation, easy checkout, and the luxury feel is unmatched for the price.", rating: 4 },
];

export const ReviewsSection = () => (
  <section className="bg-[#F1EAE0] py-16">
    <div className="max-w-7xl mx-auto px-6 md:px-10">
      <p className="text-secondary uppercase tracking-[0.25em] text-xs font-semibold mb-2 text-center">Testimonials</p>
      <h2 className="font-display text-3xl md:text-4xl text-primary text-center mb-10">Loved By Our Customers</h2>
      <div className="grid md:grid-cols-3 gap-6">
        {reviews.map((r, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
            className="bg-white rounded-luxe p-6 shadow-luxe"
          >
            <div className="flex gap-1 text-secondary mb-3">
              {Array.from({ length: r.rating }).map((_, j) => (
                <FiStar key={j} className="fill-secondary" size={14} />
              ))}
            </div>
            <p className="text-primary/70 text-sm leading-relaxed mb-5">"{r.text}"</p>
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-secondary/20 flex items-center justify-center font-semibold text-secondary text-sm">
                {r.avatar}
              </div>
              <p className="font-semibold text-primary text-sm">{r.name}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);

export const NewsletterSection = () => {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.trim()) return toast.error("Please enter your email");
    if (!/\S+@\S+\.\S+/.test(email)) return toast.error("Please enter a valid email");
    setSubscribed(true);
    setEmail("");
    toast.success("Welcome to the Luxe Circle! 🎉 Check your inbox for 10% off.");
  };

  return (
    <section className="max-w-5xl mx-auto px-6 md:px-10 py-16 text-center">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
      >
        <p className="text-secondary uppercase tracking-[0.25em] text-xs font-semibold mb-2">Members Only</p>
        <h2 className="font-display text-3xl md:text-4xl text-primary mb-3">Join The Luxe Circle</h2>
        <p className="text-primary/60 mb-8 max-w-lg mx-auto text-sm leading-relaxed">
          Subscribe for exclusive early access to drops, members-only discounts, and luxe styling tips.
          Get <span className="text-secondary font-semibold">10% off</span> your first order instantly.
        </p>

        {subscribed ? (
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="inline-flex items-center gap-3 bg-emerald-50 text-emerald-700 px-6 py-4 rounded-full border border-emerald-200"
          >
            <FiCheck className="text-xl" />
            <span className="font-medium">You're in! Welcome to the Luxe Circle ✨</span>
          </motion.div>
        ) : (
          <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
            <div className="flex-1 flex items-center bg-white rounded-full px-5 py-1 border border-secondary/30 shadow-sm gap-2">
              <FiMail className="text-secondary shrink-0" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                className="flex-1 py-2.5 bg-transparent text-sm outline-none placeholder:text-primary/40"
              />
            </div>
            <button type="submit" className="btn-luxe whitespace-nowrap">
              Subscribe
            </button>
          </form>
        )}
      </motion.div>
    </section>
  );
};
