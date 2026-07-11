import { useEffect, useState } from "react";
import { FiUsers, FiBox, FiShoppingBag, FiDollarSign } from "react-icons/fi";
import { getAdminStatsApi } from "../../services/shopService";

const StatCard = ({ icon: Icon, label, value, color }) => (
  <div className="bg-white rounded-luxe shadow-luxe p-6 flex items-center gap-4">
    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-xl text-white ${color}`}>
      <Icon />
    </div>
    <div>
      <p className="text-sm text-primary/50">{label}</p>
      <p className="text-2xl font-semibold text-primary">{value}</p>
    </div>
  </div>
);

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    getAdminStatsApi().then((res) => setStats(res.data.stats)).catch(console.error);
  }, []);

  return (
    <div>
      <h1 className="font-display text-3xl text-primary mb-8">Admin Dashboard</h1>

      {!stats ? (
        <p className="text-primary/50">Loading stats...</p>
      ) : (
        <>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
            <StatCard icon={FiUsers} label="Total Customers" value={stats.totalUsers} color="bg-blue-500" />
            <StatCard icon={FiBox} label="Total Products" value={stats.totalProducts} color="bg-purple-500" />
            <StatCard icon={FiShoppingBag} label="Total Orders" value={stats.totalOrders} color="bg-orange-500" />
            <StatCard icon={FiDollarSign} label="Total Revenue" value={`₹${stats.totalRevenue}`} color="bg-emerald-500" />
          </div>

          <div className="bg-white rounded-luxe shadow-luxe p-6">
            <h2 className="font-semibold text-lg text-primary mb-4">Orders by Status</h2>
            <div className="flex flex-wrap gap-4">
              {stats.ordersByStatus.map((s) => (
                <div key={s._id} className="px-5 py-3 rounded-xl bg-background text-sm capitalize">
                  <span className="font-medium">{s._id}:</span> {s.count}
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default AdminDashboard;
