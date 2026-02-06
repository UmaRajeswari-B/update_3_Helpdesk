 import{ useNavigate, useParams,useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import axios from "axios";
import "./TicketAttachment.css";


export default function TicketAttachment() {
  const { id } = useParams();
  const { state } = useLocation();
  const [ticket, setTicket] = useState(state?.ticket || null);
  const [files, setFiles] = useState([]);
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [showSuccessPopup, setShowSuccessPopup] = useState(false);

  const token = localStorage.getItem("token");
  const navigate = useNavigate();


  // Fetch ticket if not passed via state
  useEffect(() => {
    if (!ticket) {
      axios
        .get(`http://localhost:5000/api/tickets/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        .then((res) => setTicket(res.data))
        .catch(() => {
          setUploadedFiles([{ name: "Failed to load ticket", status: "error" }]);
        });
    }
  }, [id, ticket, token]);

  // Upload files sequentially
  const uploadFiles = async () => {
    if (files.length === 0) {
      alert("Please choose at least one file ❌"); // simple alert instead of unused toast
      return;
    }

    const uploaded = [];

    for (let file of files) {
      const formData = new FormData();
      formData.append("attachment", file);

      let status = "error";

      try {
        await axios.post(
          `http://localhost:5000/api/tickets/${id}/attachment`,
          formData,
          {
            headers: {
              "Content-Type": "multipart/form-data",
              Authorization: `Bearer ${token}`,
            },
          }
        );
        status = "success";
      } catch {
        status = "error";
      }

      uploaded.push({ name: file.name, status, animate: true });
    }

    setUploadedFiles((prev) => [...prev, ...uploaded]);
    setFiles([]); // clear selected files
    setShowSuccessPopup(true); // show success popup after all uploads
  };

  // Remove file from selected files before upload
  const removeFile = (index) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="max-w-3xl mx-auto mt-12 px-4 relative">
      {/* SUCCESS POPUP */}
    
{showSuccessPopup && (
  <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
    <div className="bg-white rounded-3xl p-8 shadow-2xl text-center w-[90%] max-w-md animate-fadeIn">
      <h3 className="text-2xl font-bold text-green-600 mb-4">
        Upload Successful ✅
      </h3>
      <p className="text-gray-600 mb-6">
        Your files have been uploaded successfully.
      </p>
      <button
        onClick={() =>{
        setShowSuccessPopup(false);
        navigate("/sla-project");
}}
        className="px-8 py-2 rounded-xl bg-green-500 hover:bg-green-600 text-white font-semibold transition"
      >
        OK
      </button>
    </div>
  </div>
)}

      

      {/* Ticket Card */}
      <div className="bg-gradient-to-r from-purple-100 to-pink-100 shadow-2xl rounded-3xl p-8 border border-pink-300">
        <h2 className="text-3xl md:text-4xl font-extrabold text-purple-800 mb-6 text-center">
          Files & Attachment
        </h2>

        {ticket ? (
          <>
            {/* Ticket Details */}
            <div className="mb-6 p-6 rounded-2xl bg-gradient-to-r from-white via-purple-50 to-pink-50 shadow-inner border-l-8 border-purple-500">
              <h3 className="text-2xl font-bold text-purple-900 mb-1">{ticket.title}</h3>
              <p className="text-gray-700 mb-2">{ticket.description}</p>
              <p className="font-semibold">
                Status:{" "}
                <span
                  className={`px-4 py-1 rounded-full font-semibold text-white text-sm shadow-md ${
                    ticket.status === "Closed"
                      ? "bg-green-500"
                      : ticket.status === "Pending"
                      ? "bg-yellow-500"
                      : "bg-red-500"
                  }`}
                >
                  {ticket.status || "Open"}
                </span>
              </p>
            </div>

            {/* Info */}
            <p className="text-gray-700 mb-4 text-center font-medium">
              Attach up to 3 files related to your issue
            </p>

            {/* File Input */}
            <label className="block mb-4 cursor-pointer">
              <div className="bg-gradient-to-r from-blue-400 to-blue-600 text-white px-6 py-3 font-bold rounded-2xl text-center shadow-lg hover:scale-105 transform transition-all duration-300">
                {files.length === 0
                  ? "Click to select files"
                  : `${files.length} file(s) selected`}
              </div>
              <input
                type="file"
                multiple
                accept=".jpg,.jpeg,.png,.pdf,.doc,.docx"
                className="hidden"
                onChange={(e) => {
                  const selected = Array.from(e.target.files).slice(0, 3);
                  setFiles(selected);
                }}
              />
            </label>

            {/* Selected Files with Delete */}
            {files.length > 0 && (
              <ul className="mb-4 list-disc list-inside text-gray-800 space-y-1">
                {files.map((f, idx) => (
                  <li
                    key={idx}
                    className="flex justify-between items-center font-medium px-3 py-1 rounded-lg bg-purple-100 hover:bg-purple-200 transition"
                  >
                    {f.name}
                    <button
                      onClick={() => removeFile(idx)}
                      className="ml-4 text-red-600 font-bold hover:text-red-800"
                    >
                      ❌
                    </button>
                  </li>
                ))}
              </ul>
            )}

            {/* Upload Button */}
            <button
              onClick={uploadFiles}
              className="w-full bg-gradient-to-r from-green-400 to-green-600 hover:from-green-300 hover:to-green-400 text-white font-bold py-4 rounded-2xl shadow-lg transition transform hover:scale-105"
            >
              Upload
            </button>

            {/* Uploaded Files */}
            {uploadedFiles.length > 0 && (
              <div className="mt-6">
                <h4 className="text-lg font-bold mb-2 text-purple-800">
                  Uploaded Files
                </h4>
                <ul className="space-y-2">
                  {uploadedFiles.map((f, idx) => (
                    <li
                      key={idx}
                      className={`inline-block px-5 py-1 rounded-full font-semibold text-white shadow-md transform transition-all duration-500 ${
                        f.status === "success"
                          ? "bg-gradient-to-r from-green-400 to-green-600"
                          : "bg-gradient-to-r from-red-400 to-red-600"
                      } ${f.animate ? "opacity-0 translate-y-4 animate-fadeIn" : ""}`}
                    >
                      {f.status === "success" ? "✅" : "❌"} {f.name}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </>
        ) : (
          <p className="text-center text-gray-500">Loading ticket...</p>
        )}
      </div>
    </div>
  );
}
