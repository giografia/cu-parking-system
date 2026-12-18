import { Navigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function AdminRoute({ children }) {
  const { user, role, loading } = useAuth();
  if (loading || (user && role === null)) return null; //still loading
  if (role !== "admin") return <Navigate to="/" replace />;
  return children;
}
