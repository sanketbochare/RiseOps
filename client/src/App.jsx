import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext.jsx";
import ProtectedRoute from "./components/protectedRoute";
import AppLayout from "./layouts/AppLayout";
import AuthPage from "./pages/authPage";
import AlertSimulator from "./components/AlertSimulator";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<AuthPage />} />
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <AppLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<AlertSimulator />} />
            <Route path="services" element={<div>Services Registry (Next)</div>} />
            <Route path="handoffs" element={<div>Handoff Center (Next)</div>} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}