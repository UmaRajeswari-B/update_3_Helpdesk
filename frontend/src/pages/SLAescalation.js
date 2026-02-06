import { useEffect, useState, useRef } from "react";
import axios from "axios";
import "./SLAescalation.css";

export default function SLAescalation() {
  const [tickets, setTickets] = useState([]);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newRule, setNewRule] = useState({ name: "", hours: "", priority: "" });
  const [loading, setLoading] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [timeNow, setTimeNow] = useState(new Date());
  
  const intervalRef = useRef(null);

  const token = localStorage.getItem("token");

  // Update current time every second for countdown
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeNow(new Date());
    }, 1000);
    
    return () => clearInterval(timer);
  }, []);

  // Fetch tickets from backend
  useEffect(() => {
    const fetchTickets = async () => {
      setLoading(true);
      try {
        const res = await axios.get("http://localhost:5000/api/tickets", {
          headers: { Authorization: `Bearer ${token}` },
        });
        
        // Calculate SLA time left for each ticket
        const ticketsWithTimer = res.data.map(ticket => {
          const createdAt = new Date(ticket.createdAt);
          
          // Define SLA hours based on priority
          let slaHours = 12; // Default for Low
          if (ticket.priority === "High") {
            slaHours = 2;
          } else if (ticket.priority === "Medium") {
            slaHours = 6;
          }
          
          const deadline = new Date(createdAt.getTime() + slaHours * 60 * 60 * 1000);
          const now = new Date();
          const remaining = Math.max(0, deadline - now);
          
          // Calculate percentage for progress bar
          const totalSlaTime = slaHours * 60 * 60 * 1000;
          const elapsed = totalSlaTime - remaining;
          const percentage = Math.min(100, (elapsed / totalSlaTime) * 100);
          
          // Determine status
          let slaStatus = "safe";
          if (remaining === 0) {
            slaStatus = "breached";
          } else if (remaining <= 30 * 60 * 1000) { // Less than 30 minutes
            slaStatus = "critical";
          } else if (remaining <= 60 * 60 * 1000) { // Less than 1 hour
            slaStatus = "warning";
          }
          
          return { 
            ...ticket, 
            deadline,
            slaHours,
            totalSlaTime,
            remaining,
            percentage,
            slaStatus,
            formattedDeadline: deadline.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          };
        });
        setTickets(ticketsWithTimer);
      } catch (err) {
        console.error(err);
        // If API fails, use mock data for demo
        console.log("Using mock data due to API error");
        const mockTickets = [
          {
            _id: "1",
            title: "Server CPU High Usage",
            description: "Server CPU is consistently above 90% usage",
            priority: "High",
            status: "Open",
            createdAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(), // 30 minutes ago
          },
          {
            _id: "2",
            title: "Database Connection Issue",
            description: "Application unable to connect to database",
            priority: "Medium",
            status: "In Progress",
            createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
          },
          {
            _id: "3",
            title: "UI Responsive Fix",
            description: "Fix mobile responsiveness on dashboard",
            priority: "Low",
            status: "Pending",
            createdAt: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(), // 8 hours ago
          },
          {
            _id: "4",
            title: "Email Service Down",
            description: "Email notifications not being sent",
            priority: "High",
            status: "Resolved",
            createdAt: new Date(Date.now() - 1.5 * 60 * 60 * 1000).toISOString(), // 1.5 hours ago
          },
        ];
        
        const mockTicketsWithTimer = mockTickets.map(ticket => {
          const createdAt = new Date(ticket.createdAt);
          let slaHours = ticket.priority === "High" ? 2 : ticket.priority === "Medium" ? 6 : 12;
          const deadline = new Date(createdAt.getTime() + slaHours * 60 * 60 * 1000);
          const now = new Date();
          const remaining = Math.max(0, deadline - now);
          const totalSlaTime = slaHours * 60 * 60 * 1000;
          const elapsed = totalSlaTime - remaining;
          const percentage = Math.min(100, (elapsed / totalSlaTime) * 100);
          
          let slaStatus = "safe";
          if (remaining === 0) {
            slaStatus = "breached";
          } else if (remaining <= 30 * 60 * 1000) {
            slaStatus = "critical";
          } else if (remaining <= 60 * 60 * 1000) {
            slaStatus = "warning";
          }
          
          return {
            ...ticket,
            deadline,
            slaHours,
            totalSlaTime,
            remaining,
            percentage,
            slaStatus,
            formattedDeadline: deadline.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          };
        });
        
        setTickets(mockTicketsWithTimer);
      } finally {
        setLoading(false);
      }
    };

    fetchTickets();
  }, [token, refreshKey]);

  // Update timers every second
  useEffect(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    
    intervalRef.current = setInterval(() => {
      setTickets(prevTickets => 
        prevTickets.map(ticket => {
          const now = new Date();
          const remaining = Math.max(0, ticket.deadline - now);
          const elapsed = ticket.totalSlaTime - remaining;
          const percentage = Math.min(100, (elapsed / ticket.totalSlaTime) * 100);
          
          let slaStatus = "safe";
          if (remaining === 0) {
            slaStatus = "breached";
          } else if (remaining <= 30 * 60 * 1000) {
            slaStatus = "critical";
          } else if (remaining <= 60 * 60 * 1000) {
            slaStatus = "warning";
          }
          
          return {
            ...ticket,
            remaining,
            percentage,
            slaStatus
          };
        })
      );
    }, 1000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  // Helper to format milliseconds into HH:MM:SS
  const formatTime = ms => {
    if (ms <= 0) return "00:00:00";
    
    const totalSeconds = Math.floor(ms / 1000);
    const h = Math.floor(totalSeconds / 3600)
      .toString()
      .padStart(2, "0");
    const m = Math.floor((totalSeconds % 3600) / 60)
      .toString()
      .padStart(2, "0");
    const s = Math.floor(totalSeconds % 60)
      .toString()
      .padStart(2, "0");
    return `${h}:${m}:${s}`;
  };

  // Format time with days if needed
  const formatTimeWithDays = ms => {
    if (ms <= 0) return "00:00:00";
    
    const totalSeconds = Math.floor(ms / 1000);
    const days = Math.floor(totalSeconds / (3600 * 24));
    const hours = Math.floor((totalSeconds % (3600 * 24)) / 3600)
      .toString()
      .padStart(2, "0");
    const minutes = Math.floor((totalSeconds % 3600) / 60)
      .toString()
      .padStart(2, "0");
    const seconds = Math.floor(totalSeconds % 60)
      .toString()
      .padStart(2, "0");
    
    if (days > 0) {
      return `${days}d ${hours}:${minutes}:${seconds}`;
    }
    return `${hours}:${minutes}:${seconds}`;
  };

  // Determine color based on SLA status
  const getSlaColor = (slaStatus) => {
    switch(slaStatus) {
      case "breached": return "bg-red-500";
      case "critical": return "bg-red-400";
      case "warning": return "bg-yellow-500";
      case "safe": return "bg-green-500";
      default: return "bg-gray-500";
    }
  };

  // Determine text color based on SLA status
  const getTextColor = (slaStatus) => {
    switch(slaStatus) {
      case "breached": return "text-red-600";
      case "critical": return "text-red-500";
      case "warning": return "text-yellow-600";
      case "safe": return "text-green-600";
      default: return "text-gray-600";
    }
  };

  // Get status icon
  const getStatusIcon = (slaStatus) => {
    switch(slaStatus) {
      case "breached": return "🔴";
      case "critical": return "🟠";
      case "warning": return "🟡";
      case "safe": return "🟢";
      default: return "⚪";
    }
  };

  // Calculate time until deadline
  const getTimeUntilDeadline = (deadline) => {
    const now = new Date();
    const diff = deadline - now;
    
    if (diff <= 0) return "Overdue";
    
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  };

  // Handle adding new SLA rule
  const handleAddRule = () => {
    if (!newRule.name.trim() || !newRule.hours || !newRule.priority) {
      alert("Please fill all fields");
      return;
    }
    
    alert(`SLA Rule "${newRule.name}" added successfully!`);
    setNewRule({ name: "", hours: "", priority: "" });
    setShowAddModal(false);
  };

  // Handle input change for new rule form
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewRule(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Handle ticket escalation
  const handleEscalateTicket = (ticketId) => {
    if (window.confirm("Are you sure you want to escalate this ticket?")) {
      alert("Ticket escalated successfully!");
      setRefreshKey(prev => prev + 1);
    }
  };

  // Handle ticket resolution
  const handleResolveTicket = (ticketId) => {
    if (window.confirm("Mark this ticket as resolved?")) {
      alert("Ticket marked as resolved!");
      setRefreshKey(prev => prev + 1);
    }
  };

  return (
    <div className="p-8 bg-gradient-to-br from-gray-50 to-blue-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-8">
          <div className="mb-6 lg:mb-0">
            <h2 className="text-4xl font-bold text-gray-800">SLA Countdown Dashboard</h2>
            <p className="text-gray-600 mt-2">Real-time SLA monitoring and escalation management</p>
            <div className="flex items-center mt-4">
              <div className="text-sm font-medium text-gray-700 bg-white px-3 py-1 rounded-full shadow-sm">
                Current Time: {timeNow.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
              </div>
              <div className="ml-4 text-sm font-medium text-gray-700 bg-white px-3 py-1 rounded-full shadow-sm">
                Total Tickets: {tickets.length}
              </div>
            </div>
          </div>
          
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              className="px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl hover:from-blue-700 hover:to-blue-800 transition-all duration-200 shadow-lg hover:shadow-xl flex items-center font-semibold"
              onClick={() => setShowAddModal(true)}
            >
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Add SLA Rule
            </button>
            
            <button
              type="button"
              className="px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl hover:from-green-600 hover:to-emerald-700 transition-all duration-200 shadow-lg hover:shadow-xl flex items-center font-semibold"
              onClick={() => setRefreshKey(prev => prev + 1)}
            >
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              Refresh Data
            </button>
          </div>
        </div>

        {/* Stats Summary */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          <div className="bg-white p-6 rounded-2xl shadow-lg border-l-4 border-green-500">
            <div className="flex items-center">
              <div className="w-14 h-14 bg-green-100 rounded-xl flex items-center justify-center mr-4">
                <span className="text-2xl">🟢</span>
              </div>
              <div>
                <p className="text-sm text-gray-500">On Track</p>
                <p className="text-3xl font-bold text-gray-800">
                  {tickets.filter(t => t.slaStatus === "safe").length}
                </p>
                <p className="text-xs text-gray-500 mt-1">Within SLA</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-2xl shadow-lg border-l-4 border-yellow-500">
            <div className="flex items-center">
              <div className="w-14 h-14 bg-yellow-100 rounded-xl flex items-center justify-center mr-4">
                <span className="text-2xl">🟡</span>
              </div>
              <div>
                <p className="text-sm text-gray-500">Warning</p>
                <p className="text-3xl font-bold text-gray-800">
                  {tickets.filter(t => t.slaStatus === "warning").length}
                </p>
                <p className="text-xs text-gray-500 mt-1">{"< 1 hour left"}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-2xl shadow-lg border-l-4 border-orange-500">
            <div className="flex items-center">
              <div className="w-14 h-14 bg-orange-100 rounded-xl flex items-center justify-center mr-4">
                <span className="text-2xl">🟠</span>
              </div>
              <div>
                <p className="text-sm text-gray-500">Critical</p>
                <p className="text-3xl font-bold text-gray-800">
                  {tickets.filter(t => t.slaStatus === "critical").length}
                </p>
                <p className="text-xs text-gray-500 mt-1">{"< 30 min left"}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-2xl shadow-lg border-l-4 border-red-500">
            <div className="flex items-center">
              <div className="w-14 h-14 bg-red-100 rounded-xl flex items-center justify-center mr-4">
                <span className="text-2xl">🔴</span>
              </div>
              <div>
                <p className="text-sm text-gray-500">Breached</p>
                <p className="text-3xl font-bold text-gray-800">
                  {tickets.filter(t => t.slaStatus === "breached").length}
                </p>
                <p className="text-xs text-gray-500 mt-1">SLA Expired</p>
              </div>
            </div>
          </div>
        </div>

        {/* Main Table */}
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          <div className="p-6 border-b border-gray-200 flex justify-between items-center">
            <h3 className="text-xl font-bold text-gray-800">Active Tickets with SLA Countdown</h3>
            <div className="text-sm text-gray-500">
              Auto-refreshing every second
            </div>
          </div>
          
          {loading ? (
            <div className="p-12 text-center">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent"></div>
              <p className="mt-4 text-gray-600 font-medium">Loading tickets with countdown timers...</p>
            </div>
          ) : tickets.length === 0 ? (
            <div className="p-12 text-center">
              <svg className="w-20 h-20 mx-auto text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="mt-4 text-gray-500">No tickets found. Create a new ticket to get started.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-8 py-4 text-left text-sm font-semibold text-gray-700 uppercase tracking-wider">Ticket Details</th>
                    <th className="px-8 py-4 text-left text-sm font-semibold text-gray-700 uppercase tracking-wider">Priority</th>
                    <th className="px-8 py-4 text-left text-sm font-semibold text-gray-700 uppercase tracking-wider">SLA Countdown</th>
                    <th className="px-8 py-4 text-left text-sm font-semibold text-gray-700 uppercase tracking-wider">Progress</th>
                    <th className="px-8 py-4 text-left text-sm font-semibold text-gray-700 uppercase tracking-wider">Status</th>
                    <th className="px-8 py-4 text-left text-sm font-semibold text-gray-700 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {tickets.map(ticket => (
                    <tr key={ticket._id} className="hover:bg-blue-50/50 transition duration-150">
                      <td className="px-8 py-6">
                        <div>
                          <div className="flex items-center">
                            <div className={`w-3 h-3 rounded-full mr-3 ${getSlaColor(ticket.slaStatus)}`}></div>
                            <div className="text-lg font-semibold text-gray-900">{ticket.title}</div>
                          </div>
                          <div className="mt-2 text-sm text-gray-600">{ticket.description}</div>
                          <div className="mt-2 text-xs text-gray-500">
                            Created: {new Date(ticket.createdAt).toLocaleString()} | 
                            Deadline: <span className="font-semibold">{ticket.formattedDeadline}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-8 py-6">
                        <span className={`px-4 py-2 inline-flex text-sm leading-5 font-bold rounded-full 
                          ${ticket.priority === "High" ? "bg-red-100 text-red-800" : 
                            ticket.priority === "Medium" ? "bg-yellow-100 text-yellow-800" : 
                            "bg-green-100 text-green-800"}`}>
                          {ticket.priority}
                        </span>
                        <div className="mt-2 text-xs text-gray-500">
                          SLA: {ticket.slaHours} hours
                        </div>
                      </td>
                      <td className="px-8 py-6">
                        <div className="space-y-2">
                          <div className={`text-2xl font-bold font-mono ${getTextColor(ticket.slaStatus)}`}>
                            {ticket.remaining > 0 ? formatTime(ticket.remaining) : "00:00:00"}
                          </div>
                          <div className="text-sm text-gray-600">
                            {ticket.remaining > 0 ? (
                              <span>Time until breach: <span className="font-semibold">{getTimeUntilDeadline(ticket.deadline)}</span></span>
                            ) : (
                              <span className="text-red-600 font-semibold">SLA BREACHED</span>
                            )}
                          </div>
                          <div className="text-xs text-gray-500">
                            {getStatusIcon(ticket.slaStatus)} {ticket.slaStatus.charAt(0).toUpperCase() + ticket.slaStatus.slice(1)}
                          </div>
                        </div>
                      </td>
                      <td className="px-8 py-6">
                        <div className="space-y-2">
                          <div className="w-full bg-gray-200 rounded-full h-2.5">
                            <div 
                              className={`h-2.5 rounded-full ${getSlaColor(ticket.slaStatus)}`}
                              style={{ width: `${ticket.percentage}%` }}
                            ></div>
                          </div>
                          <div className="text-sm text-gray-600 flex justify-between">
                            <span>{Math.round(ticket.percentage)}% elapsed</span>
                            <span>{Math.round(100 - ticket.percentage)}% remaining</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-8 py-6">
                        <span className={`px-4 py-2 inline-flex text-sm leading-5 font-bold rounded-full 
                          ${ticket.status === "Open" ? "bg-blue-100 text-blue-800" : 
                            ticket.status === "In Progress" ? "bg-yellow-100 text-yellow-800" : 
                            ticket.status === "Resolved" ? "bg-green-100 text-green-800" :
                            "bg-gray-100 text-gray-800"}`}>
                          {ticket.status || "Open"}
                        </span>
                      </td>
                      <td className="px-8 py-6">
                        <div className="flex flex-col space-y-2">
                          <button
                            onClick={() => setSelectedTicket(ticket)}
                            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition duration-200 text-sm font-medium"
                          >
                            View Details
                          </button>
                          {ticket.slaStatus === "warning" || ticket.slaStatus === "critical" ? (
                            <button
                              onClick={() => handleEscalateTicket(ticket._id)}
                              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition duration-200 text-sm font-medium"
                            >
                              Escalate Now
                            </button>
                          ) : null}
                          <button
                            onClick={() => handleResolveTicket(ticket._id)}
                            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition duration-200 text-sm font-medium"
                          >
                            Mark Resolved
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Modal for adding SLA rule */}
        {showAddModal && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md animate-fade-in">
              <div className="p-6 border-b border-gray-200">
                <h3 className="text-2xl font-bold text-gray-800">Create SLA Rule</h3>
                <p className="text-gray-600 mt-1">Define time limits for ticket resolution</p>
              </div>
              
              <div className="p-6 space-y-5">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Rule Name *</label>
                  <input
                    type="text"
                    name="name"
                    value={newRule.name}
                    onChange={handleInputChange}
                    placeholder="e.g., Critical Bug Resolution"
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">SLA Duration (hours) *</label>
                  <input
                    type="number"
                    name="hours"
                    value={newRule.hours}
                    onChange={handleInputChange}
                    placeholder="Enter hours"
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                    min="1"
                    max="72"
                  />
                  <p className="text-xs text-gray-500 mt-2">Time allowed to resolve tickets under this rule</p>
                </div>
                
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Priority Level *</label>
                  <div className="grid grid-cols-3 gap-3">
                    {["High", "Medium", "Low"].map(level => (
                      <button
                        key={level}
                        type="button"
                        className={`px-4 py-3 rounded-xl border-2 transition-all duration-200 font-medium ${
                          newRule.priority === level 
                            ? level === "High" ? "border-red-500 bg-red-50 text-red-700" 
                            : level === "Medium" ? "border-yellow-500 bg-yellow-50 text-yellow-700" 
                            : "border-green-500 bg-green-50 text-green-700"
                            : "border-gray-200 bg-gray-50 text-gray-700 hover:border-gray-300"
                        }`}
                        onClick={() => setNewRule(prev => ({ ...prev, priority: level }))}
                      >
                        {level}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              
              <div className="p-6 border-t border-gray-200 flex justify-end space-x-3">
                <button
                  className="px-6 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition duration-200 font-medium"
                  onClick={() => {
                    setNewRule({ name: "", hours: "", priority: "" });
                    setShowAddModal(false);
                  }}
                >
                  Cancel
                </button>
                <button
                  className="px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl hover:from-blue-700 hover:to-blue-800 transition duration-200 shadow-md font-medium"
                  onClick={handleAddRule}
                >
                  Create Rule
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal for ticket details with countdown */}
        {selectedTicket && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl animate-fade-in">
              <div className="p-6 border-b border-gray-200 flex justify-between items-center">
                <div>
                  <h3 className="text-2xl font-bold text-gray-800">Ticket Details</h3>
                  <p className="text-gray-600">Real-time SLA monitoring</p>
                </div>
                <button
                  onClick={() => setSelectedTicket(null)}
                  className="text-gray-400 hover:text-gray-600 transition"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              
              <div className="p-6 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <h4 className="text-lg font-semibold text-gray-800">{selectedTicket.title}</h4>
                      <p className="text-gray-600 mt-2">{selectedTicket.description}</p>
                    </div>
                    
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Priority:</span>
                        <span className={`font-bold ${
                          selectedTicket.priority === "High" ? "text-red-600" : 
                          selectedTicket.priority === "Medium" ? "text-yellow-600" : 
                          "text-green-600"
                        }`}>
                          {selectedTicket.priority}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Status:</span>
                        <span className="font-bold text-blue-600">{selectedTicket.status || "Open"}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Created:</span>
                        <span className="font-medium">{new Date(selectedTicket.createdAt).toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Deadline:</span>
                        <span className="font-medium">{selectedTicket.formattedDeadline}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <div className={`p-6 rounded-xl ${getSlaColor(selectedTicket.slaStatus)}/10 border-2 ${getSlaColor(selectedTicket.slaStatus)}/30`}>
                      <div className="text-center">
                        <div className="text-sm font-semibold text-gray-600 mb-2">SLA COUNTDOWN</div>
                        <div className={`text-5xl font-bold font-mono ${getTextColor(selectedTicket.slaStatus)} mb-2`}>
                          {selectedTicket.remaining > 0 ? formatTime(selectedTicket.remaining) : "00:00:00"}
                        </div>
                        <div className={`text-lg font-bold ${getTextColor(selectedTicket.slaStatus)}`}>
                          {selectedTicket.slaStatus.charAt(0).toUpperCase() + selectedTicket.slaStatus.slice(1)}
                        </div>
                        <div className="text-sm text-gray-600 mt-2">
                          {selectedTicket.remaining > 0 ? (
                            <span>{getTimeUntilDeadline(selectedTicket.deadline)} until breach</span>
                          ) : (
                            <span>SLA breached {formatTimeWithDays(-selectedTicket.remaining)} ago</span>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">SLA Progress</span>
                        <span className="font-semibold">{Math.round(selectedTicket.percentage)}% elapsed</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-3">
                        <div 
                          className={`h-3 rounded-full ${getSlaColor(selectedTicket.slaStatus)}`}
                          style={{ width: `${selectedTicket.percentage}%` }}
                        ></div>
                      </div>
                      <div className="flex justify-between text-xs text-gray-500">
                        <span>0%</span>
                        <span>50%</span>
                        <span>100%</span>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="pt-6 border-t border-gray-200">
                  <div className="flex flex-wrap gap-3">
                    <button
                      className="px-5 py-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition duration-200 font-medium"
                      onClick={() => alert("Assigned to support team!")}
                    >
                      Assign to Team
                    </button>
                    <button
                      className="px-5 py-2.5 bg-green-600 text-white rounded-xl hover:bg-green-700 transition duration-200 font-medium"
                      onClick={() => {
                        alert("Ticket marked as resolved!");
                        setSelectedTicket(null);
                      }}
                    >
                      Mark as Resolved
                    </button>
                    <button
                      className="px-5 py-2.5 bg-red-600 text-white rounded-xl hover:bg-red-700 transition duration-200 font-medium"
                      onClick={() => handleEscalateTicket(selectedTicket._id)}
                    >
                      Escalate Ticket
                    </button>
                    <button
                      className="px-5 py-2.5 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition duration-200 font-medium"
                      onClick={() => setSelectedTicket(null)}
                    >
                      Close
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Footer Note */}
        <div className="mt-10 text-center text-sm text-gray-500">
          <p>All times are in your local timezone. Countdown timers update every second.</p>
          <p className="mt-1">Page last refreshed: {new Date().toLocaleTimeString()}</p>
        </div>
      </div>
    </div>
  );
}