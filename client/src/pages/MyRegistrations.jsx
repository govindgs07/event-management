import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";
import { formatDate, isPast } from "../utils.js";

export default function MyRegistrations() {
  const [regs, setRegs] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () =>
    api.get("/registrations/my").then((res) => setRegs(res.data)).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const cancel = async (eventId) => {
    if (!window.confirm("Cancel this registration?")) return;
    await api.delete(`/registrations/${eventId}`);
    load();
  };

  if (loading) return <p>Loading...</p>;
  const list = regs.filter((r) => r.event);

  return (
    <>
      <h2 className="section-title">My Registrations</h2>
      {list.length === 0 ? (
        <p className="muted">You have not registered for any event yet. <Link to="/events">Browse events</Link></p>
      ) : (
        <table>
          <thead>
            <tr><th>Event</th><th>Date</th><th>Venue</th><th>Status</th><th>Action</th></tr>
          </thead>
          <tbody>
            {list.map((r) => {
              const ended = isPast(r.event.date);
              return (
                <tr key={r._id}>
                  <td><Link to={`/events/${r.event._id}`}>{r.event.title}</Link></td>
                  <td>{formatDate(r.event.date)}</td>
                  <td>{r.event.venue}</td>
                  <td>{ended ? "Completed" : "Upcoming"}</td>
                  <td>
                    {!ended && (
                      <button className="btn btn-small btn-danger" onClick={() => cancel(r.event._id)}>
                        Cancel
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </>
  );
}
