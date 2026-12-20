import { Navigate, Route, Routes } from "react-router-dom";
import AppLayout from "./components/layout/AppLayout.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Spaces from "./pages/Spaces.jsx";
import Traffic from "./pages/Traffic.jsx";
import Tariffs from "./pages/Tariffs.jsx";
import AdminRoute from "./components/auth/AdminRoute";
import AiTools from "./pages/Assistant.jsx";

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<Dashboard />} />
        <Route path="spaces" element={<Spaces />} />
        <Route
          path="traffic"
          element={
            <AdminRoute>
              <Traffic />
            </AdminRoute>
          }
        />
        <Route path="tariffs" element={<Tariffs />} />
        <Route path="ai" element={<AiTools />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
