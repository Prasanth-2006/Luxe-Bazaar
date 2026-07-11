import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { HiX } from "react-icons/hi";
import { FiPlus, FiMinus, FiTrash2 } from "react-icons/fi";
import { closeDrawer, updateCartQty, removeCartItem } from "../../redux/slices/cartSlice";

const CartDrawer = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items, isDrawerOpen, couponDiscount } = useSelector((state) => state.cart);

  const subtotal = items.reduce(
    (sum, item) => sum + item.priceAtAdd * item.quantity,
    0
  );
  const total = Math.max(subtotal - couponDiscount, 0);

  return (
    <AnimatePresence>
      {isDrawerOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => dispatch(closeDrawer())}
            className="fixed inset-0 bg-black/40 z-50"
          />
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "tween", duration: 0.35 }}
            className="fixed right-0 top-0 h-full w-full sm:w-[420px] bg-cream z-50 flex flex-col shadow-2xl"
          >
            <div className="flex items-center justify-between px-6 py-5 border-b border-secondary/20">
              <h3 className="font-display text-2xl text-primary">Your Bag</h3>
              <button onClick={() => dispatch(closeDrawer())}>
                <HiX className="text-2xl text-primary" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
              {items.length === 0 ? (
                <p className="text-center text-primary/50 mt-20">Your bag is empty.</p>
              ) : (
                items.map((item) => (
                  <div key={item._id} className="flex gap-3 border-b border-secondary/10 pb-4">
                    <img
                      src={item.product?.images?.[0]}
                      alt={item.product?.title}
                      className="w-20 h-20 object-cover rounded-xl"
                    />
                    <div className="flex-1">
                      <p className="font-medium text-sm text-primary">{item.product?.title}</p>
                      <p className="text-secondary font-semibold text-sm mt-1">₹{item.priceAtAdd}</p>
                      {(item.size || item.color) && (
                        <p className="text-xs text-primary/50">
                          {item.size && `Size: ${item.size}`} {item.color && `Color: ${item.color}`}
                        </p>
                      )}
                      <div className="flex items-center gap-3 mt-2">
                        <button
                          onClick={() => dispatch(updateCartQty({ itemId: item._id, quantity: item.quantity - 1 }))}
                          className="w-7 h-7 rounded-full border border-primary/30 flex items-center justify-center"
                        >
                          <FiMinus size={12} />
                        </button>
                        <span className="text-sm font-medium">{item.quantity}</span>
                        <button
                          onClick={() => dispatch(updateCartQty({ itemId: item._id, quantity: item.quantity + 1 }))}
                          className="w-7 h-7 rounded-full border border-primary/30 flex items-center justify-center"
                        >
                          <FiPlus size={12} />
                        </button>
                        <button
                          onClick={() => dispatch(removeCartItem(item._id))}
                          className="ml-auto text-red-500 hover:text-red-700"
                        >
                          <FiTrash2 size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {items.length > 0 && (
              <div className="border-t border-secondary/20 px-6 py-5">
                {couponDiscount > 0 && (
                  <div className="flex justify-between text-sm text-green-700 mb-1">
                    <span>Coupon discount</span>
                    <span>-₹{couponDiscount}</span>
                  </div>
                )}
                <div className="flex justify-between items-center mb-4">
                  <span className="font-display text-xl text-primary">Total</span>
                  <span className="font-display text-xl text-primary">₹{total}</span>
                </div>
                <button
                  onClick={() => {
                    dispatch(closeDrawer());
                    navigate("/checkout");
                  }}
                  className="btn-luxe w-full text-center"
                >
                  Proceed to Checkout
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default CartDrawer;
