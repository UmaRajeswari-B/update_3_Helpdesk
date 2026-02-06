import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import UserManagement from "./pages/UserManagement";
import CreateTicket from "./pages/CreateTicket";
import TicketAttachment from "./pages/TicketAttachment";
import TicketList from "./pages/TicketList";
import SLAescalation from "./pages/SLAescalation";

// Protected route wrapper
const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem("token");
  if (!token) return <Navigate to="/" />;
  return children;
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Module 1 – Auth */}
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password/:token" element={<ResetPassword />} />

        {/* Module 2 – User Management */}
        <Route
          path="/usermanagement"
          element={
            <ProtectedRoute>
              <UserManagement />
            </ProtectedRoute>
          }
        />

        {/* Module 3 – Ticket Management */}
        <Route
          path="/tickets"
          element={
            <ProtectedRoute>
              <Tickets />
            </ProtectedRoute>
          }
        />
        <Route
          path="/tickets/create"
          element={
            <ProtectedRoute>
              <CreateTicket />
            </ProtectedRoute>
          }
        />

        {/* 4 Ticket Attachment Page (ADD HERE) */}
        <Route
          path="/ticket/:id/attachment"
          element={
            <ProtectedRoute>
              <TicketAttachment />
            </ProtectedRoute>
          }
        />

      <Route
          path="/tickets/List"
          element={
            <ProtectedRoute>
              <TicketList/>
            </ProtectedRoute>
          }
        />
        {/* Module 5 – SLA & Escalation */}
<Route
  path="/sla-project"
  element={
    <ProtectedRoute>
      <SLAescalation />
    </ProtectedRoute>
  }
/>


        {/* Default */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
