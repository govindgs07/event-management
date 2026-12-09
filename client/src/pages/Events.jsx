import { useEffect, useState } from "react";
import api from "../api";
import EventCard from "../components/EventCard.jsx";
import { isPast } from "../utils.js";

const categories = ["All", "Technical", "Cultural", "Sports", "Workshop", "Seminar", "Other"];

export default function Events() {
  const [events, setEvents] = useState([]);
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("All");
  const [when, setWhen] = useState("upcoming");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .get("/events", { params: { q, category } })
      .then((res) => setEvents(res.data))
      .finally(() => setLoading(false));
  }, [q, category]);

  const shown = events.filter((e) =>
    when === "all" ? true : when === "past" ? isPast(e.date) : !isPast(e.date)
  );

  return (
    <>
      <div className="page-banner">
        <h1>Explore Events</h1>
        <p>Find an event you love and register in one click</p>
      </div>

      <div className="container">
        <div className="filter-bar">
          <div className="search-box">
            <span>🔍</span>
            <input placeholder="Search events..." value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            {categories.map((c) => <option key={c} value={c}>{c === "All" ? "All Categories" : c}</option>)}
          </select>
          <select value={when} onChange={(e) => setWhen(e.target.value)}>
            <option value="upcoming">Upcoming Events</option>
            <option value="past">Past Events</option>
            <option value="all">All Events</option>
          </select>
        </div>

        {loading ? (
          <p>Loading...</p>
        ) : shown.length === 0 ? (
          <p className="muted center">No events found.</p>
        ) : (
          <>
            <p className="muted result-count">{shown.length} event{shown.length > 1 ? "s" : ""} found</p>
            <div className="grid">
              {shown.map((e) => <EventCard key={e._id} event={e} />)}
            </div>
          </>
        )}
      </div>
    </>
  );
}
