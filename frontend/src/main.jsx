
import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import App from "./App.jsx";
import StudentMenu from "./pages/StudentMenu.jsx";
import AdminDashboard from "./pages/AdminDashboard.jsx";

import { CanteenDataProvider } from "./context/CanteenDataContext";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <CanteenDataProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/student" replace />} />
          <Route path="/student" element={<StudentMenu />} />
          <Route path="/canteen" element={<App />} />
          <Route path="/admin" element={<AdminDashboard />} />
        </Routes>
      </BrowserRouter>
    </CanteenDataProvider>
  </React.StrictMode>
);
