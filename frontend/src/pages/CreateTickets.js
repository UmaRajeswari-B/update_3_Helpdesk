import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function CreateTicket() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const token = localStorage.getItem("token");
  const navigate = useNavigate();

  const handleCreateTicket = async (e) => {
    e.preventDefault();

    try {
      await axios.post(
        "http://localhost:5000/api/tickets",
        { title, description },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      alert("Ticket Created ✅");
      navigate("/tickets/list");
    } catch (err) {
      alert("Ticket creation failed");
    }
  };

  return (
    <div className="p-8">
      <h2 className="text-2xl font-bold mb-4">Create Ticket</h2>

      <form onSubmit={handleCreateTicket} className="bg-gray-100 p-4 rounded w-96">
        <label>Title</label>
        <input
          className="w-full mb-3 p-2 border"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <label>Description</label>
        <textarea
          className="w-full mb-3 p-2 border"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        <button className="bg-blue-600 text-white px-4 py-2 rounded">
          Create Ticket
        </button>
      </form>
    </div>
  );
}