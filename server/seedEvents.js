// Run: npm run seed:events
// 18 demo events (with images) + 5 demo students + some registrations.
// Dates aaj ki date se aage ki hoti hain, isliye kabhi purani nahi hongi.
// Jo event pehle se hai (same title) use dobara nahi banata.
require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");
const Event = require("./models/Event");
const Registration = require("./models/Registration");

const pad = (n) => String(n).padStart(2, "0");
const daysFromToday = (n) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

const slug = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

const events = [
  ["Hackathon 2026", "Technical", 3, "9:00 AM", "Computer Lab 1", 60, "24-hour coding challenge where teams build a working project around a real-world problem."],
  ["Web Development Workshop", "Workshop", 5, "10:00 AM", "Seminar Hall", 80, "Hands-on workshop covering HTML, CSS, JavaScript and React basics."],
  ["Annual Cultural Fest", "Cultural", 7, "4:00 PM", "Main Auditorium", 300, "Music, dance and drama performances by students from all departments."],
  ["Inter-College Cricket Tournament", "Sports", 8, "8:00 AM", "College Ground", 120, "Knockout cricket tournament between teams from nearby colleges."],
  ["AI & Machine Learning Seminar", "Seminar", 10, "11:00 AM", "Conference Room", 100, "Industry expert talk on how AI is changing software development."],
  ["Quiz Competition", "Technical", 12, "2:00 PM", "Room 204", 40, "General knowledge and technology quiz in teams of two."],
  ["Poster Making Contest", "Cultural", 13, "10:30 AM", "Art Room", 50, "Create a poster on the theme 'Digital India'. Materials are provided."],
  ["Resume Building Workshop", "Workshop", 15, "11:00 AM", "Seminar Hall", 70, "Learn how to write a strong resume and LinkedIn profile before placements."],
  ["Chess Championship", "Sports", 16, "9:30 AM", "Indoor Games Room", 4, "Individual chess tournament played in the Swiss format."],
  ["Cyber Security Awareness Talk", "Seminar", 18, "12:00 PM", "Main Auditorium", 150, "Learn how to stay safe from phishing, fraud and data theft."],
  ["Code Debugging Contest", "Technical", 20, "10:00 AM", "Computer Lab 2", 50, "Find and fix bugs in the given programs as fast as you can."],
  ["Singing Competition", "Cultural", 22, "3:00 PM", "Open Air Theatre", 80, "Solo singing competition open to all students."],
  ["Football League Match", "Sports", 24, "4:30 PM", "College Ground", 100, "Friendly league match between BCA, BBA and B.Com teams."],
  ["Placement Preparation Seminar", "Seminar", 26, "10:00 AM", "Main Auditorium", 200, "Tips on aptitude tests, group discussions and interviews."],
  ["UI/UX Design Workshop", "Workshop", 28, "10:00 AM", "Computer Lab 3", 45, "Learn the basics of wireframing and prototyping a mobile app."],
  ["Tech Paper Presentation", "Technical", 30, "11:30 AM", "Conference Room", 60, "Present your research paper or project idea in front of faculty judges."],
  ["Blood Donation Camp", "Other", 33, "9:00 AM", "College Health Center", 100, "Organized with the NSS unit in association with a local hospital."],
  ["Farewell Party 2026", "Cultural", 40, "5:00 PM", "Main Auditorium", 250, "Farewell function for the final year students."],
];

// Rules by category
const RULES = {
  Technical: ["Follow the instructions of the organizers", "Use of unfair means leads to disqualification", "Be on time, late teams may not be allowed", "Judges' decision will be final"],
  Cultural: ["Performance time limit must be followed", "Offensive or vulgar content is not allowed", "Report to the backstage team before your turn", "Judges' decision will be final"],
  Sports: ["Play in the true spirit of sportsmanship", "Wear proper sports gear", "Referee's decision will be final", "Teams not on time may be disqualified"],
  Workshop: ["Be present for the full session", "Keep mobile phones on silent", "Participate actively and ask questions", "Certificates are given only to attendees"],
  Seminar: ["Be seated 10 minutes before the start", "Keep mobile phones on silent", "Ask questions only in the Q&A session", "Maintain silence and discipline in the hall"],
  Other: ["Carry your college ID card", "Follow the instructions of the volunteers", "Maintain discipline at the venue", "Only registered students are allowed"],
};

// Event specific: [requirements, tools & gadgets, knowledge & skills]
const EXTRAS = {
  "Hackathon 2026": [["Team of 2 to 4 students", "Valid college ID card", "Registration confirmation from this website"], ["Laptop with charger", "VS Code or any code editor", "GitHub account"], ["Basics of HTML, CSS and JavaScript", "Knowledge of any programming language", "Problem solving and teamwork"]],
  "Web Development Workshop": [["Basic computer knowledge", "College ID card", "Notebook and pen"], ["Laptop with Node.js installed", "VS Code", "Google Chrome"], ["Basic HTML and CSS", "No prior React knowledge needed", "Curiosity to learn"]],
  "Annual Cultural Fest": [["College ID card", "Separate registration for each performance", "Reach the venue 30 minutes early"], ["Costumes and props (for performers)", "Music files on a pen drive", "Water bottle"], ["Singing, dancing, acting or any stage talent", "Stage confidence", "Team coordination"]],
  "Inter-College Cricket Tournament": [["Team of 11 players plus 2 substitutes", "Valid college ID cards", "Registration by the team captain"], ["Cricket kit (bat, pads, helmet)", "Team jersey", "Water bottle"], ["Batting, bowling or fielding skills", "Fitness and teamwork", "Knowledge of cricket rules"]],
  "AI & Machine Learning Seminar": [["College ID card", "Registration confirmation", "Be seated 10 minutes before the start"], ["Notebook and pen", "Smartphone for live Q&A", "Laptop (optional)"], ["Basic computer knowledge", "Interest in AI and programming", "No prior ML experience required"]],
  "Quiz Competition": [["Team of 2 students", "College ID card", "Registration before the last date"], ["Pen and notebook", "Water bottle", "Calculator (optional)"], ["General knowledge", "Computer science basics", "Quick thinking"]],
  "Poster Making Contest": [["Individual participation", "College ID card", "Theme: Digital India"], ["Pencils and color pens", "Brushes and watercolors (optional)", "Ruler and eraser"], ["Creativity and drawing", "Good color sense", "Ability to explain your idea"]],
  "Resume Building Workshop": [["Open to pre-final and final year students", "College ID card", "Bring your current resume (if any)"], ["Laptop (optional)", "Pen and notebook", "Printed or digital copy of your resume"], ["Basic English writing", "Knowledge of your projects and skills", "Willingness to take feedback"]],
  "Chess Championship": [["Individual participation", "College ID card", "Be present 15 minutes before your round"], ["Chess clocks are provided", "Pen to note moves", "Water bottle"], ["Knowledge of chess rules", "Opening and endgame basics", "Patience and concentration"]],
  "Cyber Security Awareness Talk": [["College ID card", "Registration confirmation", "Open to all departments"], ["Notebook and pen", "Smartphone for live demos", "Laptop (optional)"], ["Basic internet and mobile usage", "Awareness of social media", "No technical background needed"]],
  "Code Debugging Contest": [["Individual participation", "College ID card", "Registration before the last date"], ["Computer lab systems are provided", "Pen and paper for notes", "College ID card"], ["C, C++, Java or Python basics", "Logical thinking", "Reading and fixing code quickly"]],
  "Singing Competition": [["Solo performance of 3 to 4 minutes", "College ID card", "Submit your song name in advance"], ["Karaoke track on a pen drive", "Water bottle", "Own instrument (optional)"], ["Good voice and sense of rhythm", "Stage confidence", "Right song selection"]],
  "Football League Match": [["Team of 7 players plus 2 substitutes", "Valid college ID cards", "Team captain must register the team"], ["Football shoes", "Team jersey and shin guards", "Water bottle"], ["Passing and dribbling", "Stamina and fitness", "Knowledge of football rules"]],
  "Placement Preparation Seminar": [["Open to pre-final and final year students", "College ID card", "Registration confirmation"], ["Notebook and pen", "Updated resume", "Laptop (optional)"], ["Basic aptitude and reasoning", "Communication skills", "Knowledge of your subjects"]],
  "UI/UX Design Workshop": [["Basic computer knowledge", "College ID card", "Free Figma account created before the event"], ["Laptop with charger", "Figma (free account)", "Google Chrome"], ["Interest in design and creativity", "Basic understanding of mobile apps", "No design experience needed"]],
  "Tech Paper Presentation": [["Team of 1 or 2 students", "Abstract submitted before the event", "College ID card"], ["Presentation file (PPT or PDF) on a pen drive", "Laptop (optional)", "Printed copy of your paper"], ["Technical writing", "Public speaking", "Subject knowledge of your topic"]],
  "Blood Donation Camp": [["Age 18 or above", "Weight 50 kg or more", "College ID card"], ["Photo ID card", "Light breakfast before donating", "Water bottle"], ["No special skills needed", "Basic health awareness", "Willingness to help others"]],
  "Farewell Party 2026": [["College ID card", "Formal or traditional dress code", "Entry only for registered students"], ["Camera or smartphone for photos", "Props (if you are performing)", "Gifts or memories to share"], ["Enthusiasm and team spirit", "Stage performance (optional)", "Volunteering (optional)"]],
};

const extra = (title, category) => {
  const [requirements, tools, skills] = EXTRAS[title] || [[], [], []];
  return { rules: RULES[category] || RULES.Other, requirements, tools, skills };
};

(async () => {
  await mongoose.connect(process.env.MONGO_URI);

  const admin = await User.findOne({ role: "admin" });

  // demo students
  const students = [];
  for (let i = 1; i <= 5; i++) {
    const email = `student${i}@college.com`;
    let u = await User.findOne({ email });
    if (!u) {
      u = await User.create({
        name: `Student ${i}`,
        email,
        password: await bcrypt.hash("student123", 10),
        department: i % 2 ? "BCA" : "BBA",
      });
    }
    students.push(u);
  }

  let created = 0;
  for (const [title, category, offset, time, venue, seats, description] of events) {
    const image = `/uploads/seed/${slug(title)}.svg`;
    const old = await Event.findOne({ title });
    if (old) {
      // give older seeded events the image and the new detail lists
      let changed = false;
      if (!old.image) { old.image = image; changed = true; }
      if (!old.rules.length) { Object.assign(old, extra(title, category)); changed = true; }
      if (changed) await old.save();
      continue;
    }
    const ev = await Event.create({
      title, category, time, venue, seats, description, image, ...extra(title, category),
      date: new Date(daysFromToday(offset)),
      createdBy: admin ? admin._id : undefined,
    });
    created++;

    // kuch registrations (chhoti seats wale event ko poora bhar do, "Seats full" dikhane ke liye)
    const count = Math.min(seats, seats <= students.length ? seats : Math.ceil(Math.random() * 4));
    const picked = [...students].sort(() => Math.random() - 0.5).slice(0, count);
    for (const s of picked) await Registration.create({ user: s._id, event: ev._id });
  }

  console.log(`Done. ${created} new events added. Demo students: student1@college.com ... student5@college.com / student123`);
  process.exit(0);
})();
