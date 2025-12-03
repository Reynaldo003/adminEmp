// src/App.jsx
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import EmployeesPage from "./components/EmployeesPage";
import LoginPage from "./pages/LoginPage";
import { isLoggedIn } from "./lib/api";

function PrivateRoute({ children }) {
  if (!isLoggedIn()) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/empleados"
          element={
            <PrivateRoute>
              <EmployeesPage />
            </PrivateRoute>
          }
        />
        <Route path="/login" element={<LoginPage />} />
        {/* ruta por defecto */}
        <Route path="*" element={<Navigate to="/empleados" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
