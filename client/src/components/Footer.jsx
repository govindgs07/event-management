import { college } from "../collegeInfo.js";

export default function Footer() {
  return (
    <footer className="footer">
      © 2026 {college.name} • College Event Management System
    </footer>
  );
}
