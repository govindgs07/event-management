import { Link } from "react-router-dom";
import { formatDate, isPast } from "../utils.js";
import EventImage from "./EventImage.jsx";

export default function EventCard({ event }) {
  const ended = isPast(event.date);
  const full = event.seatsLeft <= 0;

  let status = <p className="success">🟢 {event.seatsLeft} seats left</p>;
  if (ended) status = <p className="muted">⏹ Event ended</p>;
  else if (full) status = <p className="danger">🔴 Seats full</p>;

  return (
    <div className={`event-card ${ended ? "card-ended" : ""}`}>
      <div className="event-img">
        <EventImage event={event} />
        <span className="tag tag-float">{event.category}</span>
      </div>
      <div className="event-body">
        <h3>{event.title}</h3>
        <p className="muted">📅 {formatDate(event.date)} • {event.time}</p>
        <p className="muted">📍 {event.venue}</p>
        {status}
        <Link to={`/events/${event._id}`} className="btn btn-block">View Details</Link>
      </div>
    </div>
  );
}
