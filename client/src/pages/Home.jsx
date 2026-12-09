import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";
import EventCard from "../components/EventCard.jsx";
import HeroSlider from "../components/HeroSlider.jsx";
import ContactSection from "../components/ContactSection.jsx";
import { isPast } from "../utils.js";

export default function Home() {
  const [upcoming, setUpcoming] = useState([]);

  const load = () =>
    api.get("/events").then((res) => setUpcoming(res.data.filter((e) => !isPast(e.date))));
  useEffect(() => { load(); }, []);

  const slides = upcoming.slice(0, 5);
  // cards below the slider: next events (if there are few events, show from the start)
  const cards = upcoming.length > 5 ? upcoming.slice(5, 9) : upcoming.slice(0, 4);

  return (
    <>
      {slides.length > 0 ? (
        <HeroSlider events={slides} />
      ) : (
        <section className="hero">
          <h1>College Event Management System</h1>
          <p>No upcoming events right now. Please check back soon.</p>
        </section>
      )}

      <div className="container">
        <h2 className="section-title center">Upcoming Events</h2>
        {cards.length === 0 ? (
          <p className="muted center">No upcoming events.</p>
        ) : (
          <div className="grid">
            {cards.map((e) => <EventCard key={e._id} event={e} />)}
          </div>
        )}
        <div className="center mt">
          <Link to="/events" className="btn btn-lg">View All Events →</Link>
        </div>
      </div>

      <ContactSection />
    </>
  );
}
