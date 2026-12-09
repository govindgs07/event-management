import { college } from "../collegeInfo.js";

export default function ContactSection() {
  const items = [
    { icon: "📍", title: "Address", text: college.address },
    { icon: "📞", title: "Phone", text: college.phone },
    { icon: "✉️", title: "Email", text: college.email },
    { icon: "🕘", title: "Office Hours", text: college.hours },
  ];

  return (
    <section className="contact">
      <div className="container">
        <h2>About {college.name}</h2>
        <p className="contact-about">{college.about}</p>
        <div className="contact-grid">
          {items.map((i) => (
            <div className="contact-card" key={i.title}>
              <div className="contact-icon">{i.icon}</div>
              <h4>{i.title}</h4>
              <p>{i.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
