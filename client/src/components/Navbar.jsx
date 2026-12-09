import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <nav className="navbar">
      <Link to="/" className="brand">🎓 CollegeEvents</Link>
      <div className="nav-links">
        <NavLink to="/">Home</NavLink>
        <NavLink to="/events">Events</NavLink>
        {user?.role === "student" && <NavLink to="/my-registrations">My Registrations</NavLink>}
        {user?.role === "admin" && <NavLink to="/admin">Admin Dashboard</NavLink>}
        {user ? (
          <>
            <span className="hello">Hi, {user.name}</span>
            <button className="btn btn-small" onClick={handleLogout}>Logout</button>
          </>
        ) : (
          <>
            <NavLink to="/login">Login</NavLink>
            <NavLink to="/register" className="btn btn-small">Register</NavLink>
          </>
        )}
      </div>
    </nav>
  );
}
