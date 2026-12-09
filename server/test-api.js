// Use: server chalu rakho (npm run dev), phir naye terminal mein:  node test-api.js
// Node 18+ chahiye (node -v se check karo). Kuch install nahi karna.
const BASE = "http://localhost:5000/api";
const pad = (n) => String(n).padStart(2, "0");
function future(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

async function call(method, path, body, token) {
  const res = await fetch(BASE + path, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: "Bearer " + token } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

function show(title, r) {
  console.log(`\n${r.status < 300 ? "PASS" : "FAIL"} - ${title} (status ${r.status})`);
  console.log(JSON.stringify(r.data).slice(0, 200));
}

(async () => {
  try {
    const admin = await call("POST", "/auth/login", {
      email: "admin@college.com",
      password: "admin123",
    });
    show("1. Admin login", admin);
    const adminToken = admin.data.token;

    const event = await call(
      "POST",
      "/events",
      {
        title: "Hackathon 2026",
        description: "24 ghante ka coding event",
        category: "Technical",
        date: future(10),
        time: "10:00 AM",
        venue: "Main Auditorium",
        seats: 50,
      },
      adminToken
    );
    show("2. Admin ne event banaya", event);

    const email = `student${Date.now()}@test.com`;
    const past = await call(
      "POST",
      "/events",
      { title: "Old Event", description: "x", date: future(-1), venue: "Hall", seats: 10 },
      adminToken
    );
    show("2b. Past date event (FAIL hona chahiye)", past);

    const student = await call("POST", "/auth/register", {
      name: "Test Student",
      email,
      password: "123456",
      department: "BCA",
    });
    show("3. Student register", student);
    const studentToken = student.data.token;

    const reg = await call("POST", `/registrations/${event.data._id}`, null, studentToken);
    show("4. Student ne event mein register kiya", reg);

    const again = await call("POST", `/registrations/${event.data._id}`, null, studentToken);
    show("5. Dobara register (fail hona chahiye)", again);

    const mine = await call("GET", "/registrations/my", null, studentToken);
    show("6. Meri registrations", mine);

    const list = await call("GET", "/events");
    show("7. Events list", list);

    console.log("\nAgar 1,2,3,4,6,7 PASS aur 2b, 5 FAIL hain, toh backend bilkul sahi hai.");
  } catch (e) {
    console.log("Server se connect nahi hua. Kya `npm run dev` chal raha hai?\n", e.message);
  }
})();
