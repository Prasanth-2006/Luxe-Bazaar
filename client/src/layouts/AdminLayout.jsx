import { NavLink, Outlet } from "react-router-dom";
import { FiGrid, FiBox, FiUsers, FiShoppingBag, FiTag, FiArrowLeft } from "react-icons/fi";

const links = [
  { to: "/admin", label: "Dashboard", icon: FiGrid, end: true },
  { to: "/admin/products", label: "Products", icon: FiBox },
  { to: "/admin/orders", label: "Orders", icon: FiShoppingBag },
  { to: "/admin/users", label: "Users", icon: FiUsers },
  { to: "/admin/coupons", label: "Coupons", icon: FiTag },
];

const AdminLayout = () => {
  return (
    <div className="min-h-screen flex bg-background">
      <aside className="w-64 bg-primary text-cream p-6 hidden md:flex flex-col">
        <h2 className="font-display text-2xl mb-1">Luxe <span className="text-secondary italic">Admin</span></h2>
        <p className="text-xs text-cream/50 mb-8">Control Panel</p>
        <nav className="flex-1 space-y-1">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl text-sm transition ${
                  isActive ? "bg-secondary text-primary font-medium" : "hover:bg-white/10"
                }`
              }
            >
              <link.icon /> {link.label}
            </NavLink>
          ))}
        </nav>
        <NavLink to="/" className="flex items-center gap-2 text-sm text-cream/60 hover:text-secondary mt-6">
          <FiArrowLeft /> Back to Store
        </NavLink>
      </aside>
      <main className="flex-1 p-6 md:p-10 overflow-x-auto">
        <Outlet />
      </main>
    </div>
  );
};

export default AdminLayout;
