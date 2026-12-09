import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", department: "" });
  const [error, setError] = useState("");

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await register(form);
      navigate("/events");
    } catch (err) {
      setError(err.response?.data?.message || "Cannot connect to the server");
    }
  };

  return (
    <div className="form-box">
      <h2>Student Registration</h2>
      <form onSubmit={handleSubmit}>
        <input name="name" placeholder="Full name" required value={form.name} onChange={change} />
        <input name="email" type="email" placeholder="Email" required value={form.email} onChange={change} />
        <input name="password" type="password" placeholder="Password (min 6 characters)" required minLength={6}
          value={form.password} onChange={change} />
        <input name="department" placeholder="Department (e.g. BCA)" value={form.department} onChange={change} />
        <button className="btn" type="submit">Register</button>
      </form>
      {error && <p className="danger">{error}</p>}
      <p className="muted">Already have an account? <Link to="/login">Login</Link></p>
    </div>
  );
}
