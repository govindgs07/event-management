import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { formatDate } from "../utils.js";
import EventImage from "./EventImage.jsx";

// Full-screen slider: slides move right -> left automatically every 3 seconds
export default function HeroSlider({ events }) {
  const [index, setIndex] = useState(0);
  const count = events.length;

  useEffect(() => {
    if (count < 2) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % count), 3000);
    return () => clearInterval(timer);
  }, [count]);

  const go = (i) => setIndex((i + count) % count);

  return (
    <section className="slider">
      <div className="slides" style={{ transform: `translateX(-${index * 100}%)` }}>
        {events.map((ev) => {
          const full = ev.seatsLeft <= 0;
          return (
            <div className="slide" key={ev._id}>
              <EventImage event={ev} />
              <div className="slide-overlay" />
              <div className="slide-content">
                <span className="tag tag-light">{ev.category}</span>
                <h1>{ev.title}</h1>
                <p className="slide-desc">{ev.description}</p>
                <div className="slide-meta">
                  <span>📅 {formatDate(ev.date)}</span>
                  <span>⏰ {ev.time}</span>
                  <span>📍 {ev.venue}</span>
                  <span>{full ? "🔴 Seats full" : `💺 ${ev.seatsLeft} seats left`}</span>
                </div>
                <div className="slide-actions">
                  <Link to={`/events/${ev._id}`} className="btn btn-lg">View Details</Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {count > 1 && (
        <>
          <button className="slider-arrow left" onClick={() => go(index - 1)} aria-label="Previous">‹</button>
          <button className="slider-arrow right" onClick={() => go(index + 1)} aria-label="Next">›</button>
          <div className="dots">
            {events.map((ev, i) => (
              <button key={ev._id} className={i === index ? "dot active" : "dot"}
                onClick={() => setIndex(i)} aria-label={`Slide ${i + 1}`} />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
