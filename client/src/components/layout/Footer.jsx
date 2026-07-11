import { useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { FaInstagram, FaFacebookF, FaPinterestP, FaTwitter } from "react-icons/fa";
import { HiOutlineMail } from "react-icons/hi";
import { FiCheck } from "react-icons/fi";

const Footer = () => {
  const [email, setEmail] = useState("");
  const [joined, setJoined] = useState(false);

  const handleJoin = (e) => {
    e.preventDefault();
    if (!email.trim() || !/\S+@\S+\.\S+/.test(email)) {
      return toast.error("Please enter a valid email");
    }
    setJoined(true);
    setEmail("");
    toast.success("You're on the list! ✨");
  };

  return (
    <footer className="bg-primary text-cream mt-20">
      <div className="max-w-7xl mx-auto px-6 md:px-10 py-14 grid grid-cols-1 md:grid-cols-4 gap-10">
        {/* Brand */}
        <div>
          <h3 className="font-display text-2xl mb-3">
            Luxe <span className="text-secondary italic">Bazaar</span>
          </h3>
          <p className="text-cream/70 text-sm leading-relaxed mb-5">
            Everyday luxe finds in fashion, beauty and accessories — curated for every mood, every style, every story.
          </p>
          <div className="flex gap-3">
            {[FaInstagram, FaFacebookF, FaPinterestP, FaTwitter].map((Icon, i) => (
              <a key={i} href="#" className="w-9 h-9 rounded-full border border-secondary/40 flex items-center justify-center hover:bg-secondary hover:text-primary hover:border-secondary transition">
                <Icon size={13} />
              </a>
            ))}
          </div>
        </div>

        {/* Shop */}
        <div>
          <h4 className="font-semibold mb-4 text-secondary tracking-wide text-sm">Shop</h4>
          <ul className="space-y-2.5 text-sm text-cream/70">
            <li><Link to="/shop?category=fashion" className="hover:text-secondary transition">Fashion</Link></li>
            <li><Link to="/shop?category=beauty-skincare" className="hover:text-secondary transition">Beauty & Skincare</Link></li>
            <li><Link to="/shop?category=accessories" className="hover:text-secondary transition">Accessories</Link></li>
            <li><Link to="/shop?sort=newest" className="hover:text-secondary transition">New Arrivals</Link></li>
            <li><Link to="/shop?sort=popularity" className="hover:text-secondary transition">Best Sellers</Link></li>
          </ul>
        </div>

        {/* Support */}
        <div>
          <h4 className="font-semibold mb-4 text-secondary tracking-wide text-sm">Support</h4>
          <ul className="space-y-2.5 text-sm text-cream/70">
            <li><Link to="/orders" className="hover:text-secondary transition">Track Order</Link></li>
            <li><a href="#" className="hover:text-secondary transition">Returns & Refunds</a></li>
            <li><a href="#" className="hover:text-secondary transition">Shipping Info</a></li>
            <li><a href="#" className="hover:text-secondary transition">Size Guide</a></li>
            <li><a href="#" className="hover:text-secondary transition">Contact Us</a></li>
          </ul>
        </div>

        {/* Newsletter */}
        <div>
          <h4 className="font-semibold mb-4 text-secondary tracking-wide text-sm">Newsletter</h4>
          <p className="text-sm text-cream/70 mb-4 leading-relaxed">
            Get 10% off your first order & weekly luxe updates delivered to your inbox.
          </p>
          {joined ? (
            <div className="flex items-center gap-2 text-sm text-secondary">
              <FiCheck /> You're on the list!
            </div>
          ) : (
            <form onSubmit={handleJoin} className="space-y-2">
              <div className="flex items-center bg-white/10 rounded-full px-3 py-1.5 gap-2 border border-secondary/20">
                <HiOutlineMail className="text-secondary shrink-0" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Your email address"
                  className="bg-transparent flex-1 px-2 py-1.5 text-sm outline-none placeholder:text-cream/40 text-cream"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-secondary text-primary text-sm px-4 py-2.5 rounded-full font-semibold hover:brightness-110 transition"
              >
                Join The Circle
              </button>
            </form>
          )}
        </div>
      </div>

      <div className="border-t border-cream/10 py-5 text-center text-xs text-cream/40">
        <p>© {new Date().getFullYear()} Luxe Bazaar. All rights reserved.</p>
        <p className="mt-1">Crafted with elegance · Made in India 🇮🇳</p>
      </div>
    </footer>
  );
};

export default Footer;
