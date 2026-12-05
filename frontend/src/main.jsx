
import React from "react";
import ReactDOM from "react-dom/client";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import App from "./App.jsx";
import StudentMenu from "./pages/StudentMenu.jsx";
import AdminDashboard from "./pages/AdminDashboard.jsx";
import LandingPage from "./pages/LandingPage.jsx";
import AuthPage from "./pages/AuthPage.jsx";

import { CanteenDataProvider } from "./context/CanteenDataContext";
import "./index.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5001";

function ProtectedRoute({ children, allowedRole }) {
  const [status, setStatus] = React.useState("checking");

  React.useEffect(() => {
    let active = true;

    const verifyUser = async () => {
      const token = localStorage.getItem("grabbit_token");

      if (!token) {
        if (active) setStatus("unauthorized");
        return;
      }

      try {
        const response = await fetch(`${API_URL}/api/auth/me`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error("Authentication failed");
        }

        const user = result.data.user;
        localStorage.setItem("grabbit_user", JSON.stringify(user));

        if (active) {
          setStatus(user.role?.toLowerCase() === allowedRole ? "allowed" : "forbidden");
        }
      } catch {
        localStorage.removeItem("grabbit_token");
        localStorage.removeItem("grabbit_user");

        if (active) setStatus("unauthorized");
      }
    };

    verifyUser();

    return () => {
      active = false;
    };
  }, [allowedRole]);

  if (status === "checking") {
    return <div className="route-loader">Checking your account...</div>;
  }

  if (status === "unauthorized" || status === "forbidden") {
    localStorage.removeItem("grabbit_token");
    localStorage.removeItem("grabbit_user");

    return <Navigate to={`/login?role=${allowedRole}`} replace />;
  }

  return children;
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <CanteenDataProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />

          <Route path="/login" element={<AuthPage />} />
          <Route path="/signup" element={<AuthPage />} />

          <Route
            path="/student"
            element={
              <ProtectedRoute allowedRole="student">
                <StudentMenu />
              </ProtectedRoute>
            }
          />

          <Route
            path="/canteen"
            element={
              <ProtectedRoute allowedRole="canteen">
                <App />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRole="admin">
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </CanteenDataProvider>
  </React.StrictMode>
);
