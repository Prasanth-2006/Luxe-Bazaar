import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { getAllUsersApi, toggleBlockUserApi } from "../../services/shopService";

const AdminUsers = () => {
  const [users, setUsers] = useState([]);

  const loadUsers = async () => {
    const res = await getAllUsersApi();
    setUsers(res.data.users);
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleToggleBlock = async (id) => {
    await toggleBlockUserApi(id);
    toast.success("User status updated");
    loadUsers();
  };

  return (
    <div>
      <h1 className="font-display text-3xl text-primary mb-8">Manage Users</h1>
      <div className="bg-white rounded-luxe shadow-luxe overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-background text-left">
            <tr>
              <th className="p-4">Name</th>
              <th className="p-4">Email</th>
              <th className="p-4">Role</th>
              <th className="p-4">Status</th>
              <th className="p-4">Action</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u._id} className="border-t border-secondary/10">
                <td className="p-4">{u.name}</td>
                <td className="p-4">{u.email}</td>
                <td className="p-4 capitalize">{u.role}</td>
                <td className="p-4">{u.isBlocked ? <span className="text-red-600">Blocked</span> : <span className="text-emerald-600">Active</span>}</td>
                <td className="p-4">
                  <button onClick={() => handleToggleBlock(u._id)} className="text-sm text-secondary underline">
                    {u.isBlocked ? "Unblock" : "Block"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminUsers;
