import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { getAllOrdersApi, updateOrderStatusApi } from "../../services/shopService";

const statusOptions = ["pending", "confirmed", "packed", "shipped", "delivered", "cancelled", "returned"];

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);

  const loadOrders = async () => {
    const res = await getAllOrdersApi({ limit: 100 });
    setOrders(res.data.orders);
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const handleStatusChange = async (id, status) => {
    try {
      await updateOrderStatusApi(id, { status });
      toast.success("Order status updated");
      loadOrders();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update status");
    }
  };

  return (
    <div>
      <h1 className="font-display text-3xl text-primary mb-8">Manage Orders</h1>
      <div className="bg-white rounded-luxe shadow-luxe overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-background text-left">
            <tr>
              <th className="p-4">Order ID</th>
              <th className="p-4">Customer</th>
              <th className="p-4">Amount</th>
              <th className="p-4">Payment</th>
              <th className="p-4">Status</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o._id} className="border-t border-secondary/10">
                <td className="p-4 text-xs">{o._id}</td>
                <td className="p-4">{o.user?.name}</td>
                <td className="p-4">₹{o.totalAmount}</td>
                <td className="p-4 capitalize">{o.paymentMethod} / {o.paymentStatus}</td>
                <td className="p-4">
                  <select
                    value={o.status}
                    onChange={(e) => handleStatusChange(o._id, e.target.value)}
                    className="border border-secondary/30 rounded-lg px-2 py-1.5 capitalize"
                  >
                    {statusOptions.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminOrders;
