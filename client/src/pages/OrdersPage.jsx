import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FiPackage, FiX } from "react-icons/fi";
import { getMyOrdersApi, cancelOrderApi } from "../services/shopService";

const statusColors = {
  pending: "bg-yellow-100 text-yellow-700",
  confirmed: "bg-blue-100 text-blue-700",
  packed: "bg-indigo-100 text-indigo-700",
  shipped: "bg-purple-100 text-purple-700",
  delivered: "bg-emerald-100 text-emerald-700",
  cancelled: "bg-red-100 text-red-700",
  returned: "bg-orange-100 text-orange-700",
};

const OrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadOrders = async () => {
    try {
      const res = await getMyOrdersApi();
      setOrders(res.data.orders);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const handleCancel = async (id) => {
    try {
      await cancelOrderApi(id);
      toast.success("Order cancelled");
      loadOrders();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to cancel order");
    }
  };

  if (loading) return <div className="text-center py-24 text-primary/50">Loading orders...</div>;

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-10 py-10">
      <h1 className="font-display text-4xl text-primary mb-8 flex items-center gap-3">
        <FiPackage className="text-secondary" /> My Orders
      </h1>

      {orders.length === 0 ? (
        <p className="text-primary/50 text-center py-20">You haven't placed any orders yet.</p>
      ) : (
        <div className="space-y-5">
          {orders.map((order) => (
            <div key={order._id} className="bg-white rounded-luxe shadow-luxe p-6">
              <div className="flex flex-wrap justify-between items-center gap-3 mb-4">
                <div>
                  <p className="text-sm text-primary/50">Order ID: {order._id}</p>
                  <p className="text-xs text-primary/40">{new Date(order.createdAt).toLocaleDateString()}</p>
                </div>
                <span className={`text-xs px-3 py-1 rounded-full font-medium capitalize ${statusColors[order.status]}`}>
                  {order.status}
                </span>
              </div>

              <div className="space-y-2 mb-4">
                {order.items.map((item, i) => (
                  <div key={i} className="flex gap-3 items-center text-sm">
                    <img src={item.image} alt={item.title} className="w-12 h-12 rounded-lg object-cover" />
                    <span className="flex-1">{item.title} × {item.quantity}</span>
                    <span className="font-medium">₹{item.price * item.quantity}</span>
                  </div>
                ))}
              </div>

              <div className="flex justify-between items-center pt-3 border-t border-secondary/20">
                <p className="font-semibold text-primary">Total: ₹{order.totalAmount}</p>
                {!["shipped", "delivered", "cancelled", "returned"].includes(order.status) && (
                  <button onClick={() => handleCancel(order._id)} className="text-red-500 text-sm flex items-center gap-1">
                    <FiX /> Cancel Order
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default OrdersPage;
