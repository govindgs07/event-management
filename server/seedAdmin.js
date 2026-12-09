// Run: npm run seed   (ek baar admin account bana deta hai)
require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  const email = "admin@college.com";
  const exists = await User.findOne({ email });
  if (exists) {
    console.log("Admin already exists");
  } else {
    await User.create({
      name: "Admin",
      email,
      password: await bcrypt.hash("admin123", 10),
      role: "admin",
    });
    console.log("Admin created -> admin@college.com / admin123");
  }
  process.exit(0);
})();
