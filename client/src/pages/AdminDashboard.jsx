import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";
import { formatDate, isPast, todayStr, imageUrl } from "../utils.js";
import EventImage from "../components/EventImage.jsx";

const categories = ["Technical", "Cultural", "Sports", "Workshop", "Seminar", "Other"];
const MAX_MB = 3;
const emptyForm = {
  title: "", description: "", category: "Technical",
  date: "", time: "10:00 AM", venue: "", seats: 50,
  rules: "", requirements: "", tools: "", skills: "",
};

export default function AdminDashboard() {
  const [events, setEvents] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [originalDate, setOriginalDate] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [fileKey, setFileKey] = useState(0);
  const [msg, setMsg] = useState({ text: "", type: "" });

  // search + filters for the events table
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("all");

  const load = () => api.get("/events").then((res) => setEvents(res.data));
  useEffect(() => { load(); }, []);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const pickImage = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > MAX_MB * 1024 * 1024) {
      setMsg({ text: `Image must be smaller than ${MAX_MB} MB.`, type: "danger" });
      e.target.value = "";
      return;
    }
    setMsg({ text: "", type: "" });
    setImageFile(file);
    setPreview(URL.createObjectURL(file));
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditId(null);
    setOriginalDate("");
    setImageFile(null);
    setPreview("");
    setFileKey((k) => k + 1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // past dates are not allowed (when editing, an unchanged date is fine)
    const dateChanged = !editId || form.date !== originalDate;
    if (dateChanged && form.date < todayStr()) {
      setMsg({ text: "Event date cannot be in the past. Please select today or a future date.", type: "danger" });
      return;
    }

    try {
      const data = new FormData();
      Object.entries({ ...form, seats: Number(form.seats) }).forEach(([k, v]) => data.append(k, v));
      if (imageFile) data.append("image", imageFile);

      if (editId) await api.put(`/events/${editId}`, data);
      else await api.post("/events", data);

      setMsg({ text: editId ? "Event updated successfully" : "Event created successfully", type: "success" });
      resetForm();
      load();
    } catch (err) {
      setMsg({ text: err.response?.data?.message || "Something went wrong", type: "danger" });
    }
  };

  const startEdit = (ev) => {
    const d = ev.date.slice(0, 10);
    setEditId(ev._id);
    setOriginalDate(d);
    setImageFile(null);
    setFileKey((k) => k + 1);
    setPreview(imageUrl(ev.image));
    setMsg({ text: "", type: "" });
    setForm({
      title: ev.title, description: ev.description, category: ev.category,
      date: d, time: ev.time, venue: ev.venue, seats: ev.seats,
      rules: (ev.rules || []).join("\n"),
      requirements: (ev.requirements || []).join("\n"),
      tools: (ev.tools || []).join("\n"),
      skills: (ev.skills || []).join("\n"),
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const remove = async (id) => {
    if (!window.confirm("Delete this event? All its registrations will also be removed.")) return;
    await api.delete(`/events/${id}`);
    load();
  };

  const totalRegs = events.reduce((sum, e) => sum + e.registered, 0);
  const upcoming = events.filter((e) => !isPast(e.date)).length;

  const s = search.trim().toLowerCase();
  const filtered = events.filter(
    (ev) =>
      (!s || ev.title.toLowerCase().includes(s) || ev.venue.toLowerCase().includes(s)) &&
      (catFilter === "All" || ev.category === catFilter) &&
      (statusFilter === "all" || (statusFilter === "upcoming" ? !isPast(ev.date) : isPast(ev.date)))
  );

  return (
    <>
      <h2 className="section-title">Admin Dashboard</h2>

      <div className="grid stats">
        <div className="card stat"><h2>{events.length}</h2><p>Total Events</p></div>
        <div className="card stat"><h2>{upcoming}</h2><p>Upcoming Events</p></div>
        <div className="card stat"><h2>{totalRegs}</h2><p>Total Registrations</p></div>
      </div>

      <div className="form-box wide">
        <h3>{editId ? "Edit Event" : "Create New Event"}</h3>
        <form onSubmit={handleSubmit}>
          <input name="title" placeholder="Event title" required value={form.title} onChange={change} />
          <textarea name="description" placeholder="Description" required rows={3}
            value={form.description} onChange={change} />
          <div className="row">
            <select name="category" value={form.category} onChange={change}>
              {categories.map((c) => <option key={c}>{c}</option>)}
            </select>
            <input name="date" type="date" required min={editId ? undefined : todayStr()}
              value={form.date} onChange={change} />
            <input name="time" placeholder="Time (e.g. 10:00 AM)" value={form.time} onChange={change} />
          </div>
          <div className="row">
            <input name="venue" placeholder="Venue" required value={form.venue} onChange={change} />
            <input name="seats" type="number" min="1" required placeholder="Total seats"
              value={form.seats} onChange={change} />
          </div>

          <p className="muted small">Event details shown on the event page (write one point per line)</p>
          <div className="row">
            <textarea name="rules" rows={4} placeholder={"Rules & Guidelines\n(one point per line)"}
              value={form.rules} onChange={change} />
            <textarea name="requirements" rows={4} placeholder={"Requirements\n(one point per line)"}
              value={form.requirements} onChange={change} />
          </div>
          <div className="row">
            <textarea name="tools" rows={4} placeholder={"Tools & Gadgets to bring\n(one point per line)"}
              value={form.tools} onChange={change} />
            <textarea name="skills" rows={4} placeholder={"Knowledge & Skills needed\n(one point per line)"}
              value={form.skills} onChange={change} />
          </div>

          <div className="image-field">
            <label>Event Image (JPG, PNG or WEBP, max {MAX_MB} MB)</label>
            <input key={fileKey} type="file" accept="image/png,image/jpeg,image/webp" onChange={pickImage} />
            {preview && <img className="preview" src={preview} alt="Preview" />}
          </div>

          <div className="row">
            <button className="btn" type="submit">{editId ? "Update Event" : "Add Event"}</button>
            {editId && <button type="button" className="btn btn-gray" onClick={resetForm}>Cancel</button>}
          </div>
        </form>
        {msg.text && <p className={msg.type}>{msg.text}</p>}
      </div>

      <h3 className="section-title">All Events</h3>
      <div className="filter-bar">
        <div className="search-box">
          <span>🔍</span>
          <input placeholder="Search by title or venue..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select value={catFilter} onChange={(e) => setCatFilter(e.target.value)}>
          <option value="All">All Categories</option>
          {categories.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="all">All Status</option>
          <option value="upcoming">Upcoming</option>
          <option value="past">Completed</option>
        </select>
      </div>
      <p className="muted result-count">Showing {filtered.length} of {events.length} events</p>

      <table>
        <thead>
          <tr><th>Image</th><th>Title</th><th>Date</th><th>Venue</th><th>Seats</th><th>Status</th><th>Actions</th></tr>
        </thead>
        <tbody>
          {filtered.length === 0 && (
            <tr><td colSpan="7" className="muted">No events match your search.</td></tr>
          )}
          {filtered.map((ev) => (
            <tr key={ev._id}>
              <td><EventImage event={ev} className="thumb" /></td>
              <td><b>{ev.title}</b><br /><span className="muted small">{ev.category}</span></td>
              <td>{formatDate(ev.date)}</td>
              <td>{ev.venue}</td>
              <td>{ev.registered} / {ev.seats}</td>
              <td>{isPast(ev.date) ? "Completed" : "Upcoming"}</td>
              <td className="actions">
                <Link className="btn btn-small" to={`/admin/events/${ev._id}/participants`}>Participants</Link>
                <button className="btn btn-small btn-gray" onClick={() => startEdit(ev)}>Edit</button>
                <button className="btn btn-small btn-danger" onClick={() => remove(ev._id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
