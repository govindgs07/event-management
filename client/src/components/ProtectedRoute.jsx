import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

// role="admin" ya role="student" dene par sirf wahi access kar sakta hai
export default function ProtectedRoute({ children, role }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" />;
  if (role && user.role !== role) return <Navigate to="/" />;
  return children;
}
