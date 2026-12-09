import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../api";
import { formatDate, formatDateTime, isPast } from "../utils.js";
import EventImage from "../components/EventImage.jsx";

export default function AdminParticipants() {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [list, setList] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([api.get(`/events/${id}`), api.get(`/registrations/event/${id}`)])
      .then(([ev, regs]) => {
        setEvent(ev.data);
        setList(regs.data);
      })
      .catch(() => setError("Could not load this event."));
  }, [id]);

  const downloadCsv = () => {
    const rows = [
      ["#", "Name", "Email", "Department", "Registered On"],
      ...list.map((p, i) => [i + 1, p.user?.name || "", p.user?.email || "", p.user?.department || "", formatDateTime(p.createdAt)]),
    ];
    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = `${event.title.replace(/\s+/g, "-")}-participants.csv`;
    a.click();
  };

  if (error) return <p className="danger">{error}</p>;
  if (!event) return <p>Loading...</p>;

  return (
    <>
      <Link to="/admin" className="back-link">← Back to Dashboard</Link>

      <div className="event-summary">
        <EventImage event={event} className="summary-img" />
        <div className="summary-info">
          <span className="tag">{event.category}</span>
          <h2>{event.title}</h2>
          <p className="muted">{event.description}</p>
          <div className="summary-meta">
            <span>📅 {formatDate(event.date)}</span>
            <span>⏰ {event.time}</span>
            <span>📍 {event.venue}</span>
            <span>💺 {event.registered} / {event.seats} registered</span>
            <span>{isPast(event.date) ? "✅ Completed" : "🕒 Upcoming"}</span>
          </div>
        </div>
      </div>

      <div className="section-head">
        <h3>Registered Students ({list.length})</h3>
        {list.length > 0 && <button className="btn btn-small" onClick={downloadCsv}>⬇ Download CSV</button>}
      </div>

      {list.length === 0 ? (
        <p className="muted">No students have registered for this event yet.</p>
      ) : (
        <table>
          <thead>
            <tr><th>#</th><th>Name</th><th>Email</th><th>Department</th><th>Registered On</th></tr>
          </thead>
          <tbody>
            {list.map((p, i) => (
              <tr key={p._id}>
                <td>{i + 1}</td>
                <td>{p.user?.name}</td>
                <td>{p.user?.email}</td>
                <td>{p.user?.department || "-"}</td>
                <td>{formatDateTime(p.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
