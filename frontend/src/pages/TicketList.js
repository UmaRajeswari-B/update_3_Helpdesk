import { useEffect, useState, useCallback } from "react";
import axios from "axios";

export default function TicketList() {
  const [tickets, setTickets] = useState([]);
  const token = localStorage.getItem("token");

  const fetchTickets = useCallback(async () => {
    const res = await axios.get("http://localhost:5000/api/tickets", {
      headers: { Authorization: `Bearer ${token}` },
    });
    setTickets(res.data);
  }, [token]);

  useEffect(() => {
    fetchTickets();
  }, [fetchTickets]);

  const updateStatus = async (id, status) => {
    await axios.put(
      `http://localhost:5000/api/tickets/${id}`,
      { status },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    fetchTickets();
  };

  return (
    <div className="p-8">
      <h2 className="text-2xl font-bold mb-4">Ticket Status</h2>

      <table className="border w-full">
        <thead>
          <tr className="bg-gray-100">
            <th>Title</th>
            <th>Status</th>
            <th>Created</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {tickets.map((t) => (
            <tr key={t._id}>
              <td>{t.title}</td>
              <td
                className={
                  t.status === "Open"
                    ? "text-red-500"
                    : t.status === "Pending"
                    ? "text-yellow-500"
                    : "text-green-500"
                }
              >
                {t.status}
              </td>
              <td>{new Date(t.createdAt).toLocaleString()}</td>
              <td>
                {t.status !== "Closed" && (
                  <>
                    <button
                      onClick={() => updateStatus(t._id, "Pending")}
                      className="bg-yellow-400 px-2 py-1 mr-2"
                    >
                      Pending
                    </button>
                    <button
                      onClick={() => updateStatus(t._id, "Closed")}
                      className="bg-red-500 text-white px-2 py-1"
                    >
                      Close
                    </button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}