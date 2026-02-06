import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

export default function UserManagement() {
  const [users, setUsers] = useState([]);
  const [editingUser, setEditingUser] = useState(null);
  const [department, setDepartment] = useState("");
  const [status, setStatus] = useState("");

  const token = localStorage.getItem("token");
  const currentUserRole = localStorage.getItem("role"); // ✅ logged-in user's role
  const navigate = useNavigate();

  // ✅ Only admin, manager, superadmin can see buttons
  const canManageUsers =
    currentUserRole === "admin" ||
    currentUserRole === "manager" ||
    currentUserRole === "superadmin";

  const fetchUsers = useCallback(async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/auth/users", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUsers(res.data);
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Error fetching users");
    }
  }, [token]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleEdit = (user) => {
    setEditingUser(user);
    setDepartment(user.department);
    setStatus(user.status);
  };

  const handleUpdate = async () => {
    try {
      const res = await axios.put(
        `http://localhost:5000/api/auth/user/${editingUser._id}`,
        { department, status }, // ✅ role removed
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert(res.data.message);
      setEditingUser(null);
      fetchUsers();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Update failed");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;
    try {
      const res = await axios.delete(
        `http://localhost:5000/api/auth/user/${id}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert(res.data.message);
      fetchUsers();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Delete failed");
    }
  };

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold">User Management</h2>
        <button
          onClick={() => navigate("/CreateTicket")}
          className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700"
        >
          Go to Ticket Management
        </button>
      </div>

      <table className="min-w-full border border-gray-300 mb-6">
        <thead>
          <tr className="bg-gray-100">
            <th className="border px-4 py-2">Email</th>
            <th className="border px-4 py-2">Role</th>
            <th className="border px-4 py-2">Department</th>
            <th className="border px-4 py-2">Status</th>
            <th className="border px-4 py-2">Last Login</th>
            <th className="border px-4 py-2">Action</th>
          </tr>
        </thead>
        <tbody>
          {users.length === 0 && (
            <tr>
              <td colSpan="6" className="text-center py-4">
                No users found
              </td>
            </tr>
          )}
          {users.map((user) => (
            <tr key={user._id}>
              <td className="border px-4 py-2">{user.email}</td>
              <td className="border px-4 py-2">
                {user.role === "customer" ? "User" : user.role}
              </td>
              <td className="border px-4 py-2">{user.department}</td>
              <td className="border px-4 py-2">{user.status}</td>
              <td className="border px-4 py-2">
                {user.lastLogin
                  ? new Date(user.lastLogin).toLocaleString()
                  : "-"}
              </td>
              <td className="border px-4 py-2">
                {/* ✅ SHOW BUTTONS ONLY FOR ADMIN / MANAGER / SUPERADMIN */}
                {canManageUsers && (
                  <>
                    <button
                      onClick={() => handleEdit(user)}
                      className="bg-blue-500 text-white px-2 py-1 rounded mr-2 hover:bg-blue-600"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(user._id)}
                      className="bg-red-500 text-white px-2 py-1 rounded hover:bg-red-600"
                    >
                      Delete
                    </button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {editingUser && (
        <div className="bg-gray-100 p-4 rounded shadow-md max-w-md">
          <h3 className="text-xl font-semibold mb-2">Edit User</h3>

          {/* ❌ ROLE REMOVED */}

          <label className="block mb-1">Department</label>
          <input
            type="text"
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            className="w-full mb-2 p-2 border rounded"
          />

          <label className="block mb-1">Status</label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="w-full mb-4 p-2 border rounded"
          >
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>

          <button
            onClick={handleUpdate}
            className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 mr-2"
          >
            Save
          </button>
          <button
            onClick={() => setEditingUser(null)}
            className="bg-gray-400 text-white px-4 py-2 rounded hover:bg-gray-500"
          >
            Cancel
          </button>
        </div>
      )}
    </div>
  );
}