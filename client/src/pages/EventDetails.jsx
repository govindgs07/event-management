import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api";
import { useAuth } from "../context/AuthContext.jsx";
import { formatDate, isPast } from "../utils.js";
import EventImage from "../components/EventImage.jsx";
import ContactSection from "../components/ContactSection.jsx";
import { defaultRules, defaultRequirements, defaultTools, defaultSkills } from "../eventDefaults.js";

export default function EventDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [msg, setMsg] = useState({ text: "", type: "" });

  const load = () =>
    api.get(`/events/${id}`).then((res) => setEvent(res.data)).catch(() => setEvent(false));
  useEffect(() => { load(); }, [id]);

  const handleRegister = async () => {
    if (!user) return navigate("/login");
    try {
      const res = await api.post(`/registrations/${id}`);
      setMsg({ text: res.data.message, type: "success" });
      load();
    } catch (err) {
      setMsg({ text: err.response?.data?.message || "Something went wrong", type: "danger" });
    }
  };

  if (event === false) return <div className="container"><p>Event not found.</p></div>;
  if (!event) return <div className="container"><p>Loading...</p></div>;

  const ended = isPast(event.date);
  const full = event.seatsLeft <= 0;
  const pick = (list, fallback) => (list && list.length ? list : fallback);

  const sections = [
    { icon: "📜", title: "Rules & Guidelines", items: pick(event.rules, defaultRules[event.category] || defaultRules.Other) },
    { icon: "✅", title: "Requirements", items: pick(event.requirements, defaultRequirements) },
    { icon: "🧰", title: "Tools & Gadgets to Bring", items: pick(event.tools, defaultTools) },
    { icon: "🎓", title: "Knowledge & Skills Needed", items: pick(event.skills, defaultSkills) },
  ];

  return (
    <>
      <div className="container">
        <div className="details-page">
          <EventImage event={event} className="details-img" />
          <div className="details">
            <span className="tag">{event.category}</span>
            <h1>{event.title}</h1>
            <p>{event.description}</p>
            <div className="info">
              <p>📅 <b>Date:</b> {formatDate(event.date)}</p>
              <p>⏰ <b>Time:</b> {event.time}</p>
              <p>📍 <b>Venue:</b> {event.venue}</p>
              <p>💺 <b>Seats:</b> {event.registered} / {event.seats} filled</p>
            </div>

            {user?.role === "admin" ? (
              <p className="muted">Admins cannot register for events.</p>
            ) : (
              <button className="btn btn-lg" disabled={full || ended} onClick={handleRegister}>
                {ended ? "Event Ended" : full ? "Seats Full" : "Register Now"}
              </button>
            )}
            {msg.text && <p className={msg.type}>{msg.text}</p>}
          </div>
        </div>

        <h2 className="section-title center">Everything You Need to Know</h2>
        <div className="extra-grid">
          {sections.map((sec) => (
            <div className="extra-card" key={sec.title}>
              <h3><span>{sec.icon}</span> {sec.title}</h3>
              <ul className="check-list">
                {sec.items.map((item, i) => <li key={i}>{item}</li>)}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <ContactSection />
    </>
  );
}
