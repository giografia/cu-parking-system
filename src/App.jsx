import { Navigate, Route, Routes } from "react-router-dom";
import AppLayout from "./components/layout/AppLayout.jsx";
import PlaceholderPage from "./pages/PlaceholderPage.jsx";

import Dashboard from "./pages/Dashboard.jsx";

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<Dashboard />} />
        <Route
          path="spaces"
          element={<PlaceholderPage titleKey="nav.spaces" />}
        />
        <Route
          path="traffic"
          element={<PlaceholderPage titleKey="nav.traffic" />}
        />
        <Route
          path="tariffs"
          element={<PlaceholderPage titleKey="nav.tariffs" />}
        />
        <Route path="ai" element={<PlaceholderPage titleKey="nav.ai" />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
