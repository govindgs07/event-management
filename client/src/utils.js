import { SERVER_URL } from "./api.js";

const pad = (n) => String(n).padStart(2, "0");

// Today's date as "YYYY-MM-DD" (browser local time)
export const todayStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

export const dateOnly = (d) => new Date(d).toISOString().slice(0, 10);

export const isPast = (d) => dateOnly(d) < todayStr();

export const formatDate = (d) =>
  new Date(dateOnly(d) + "T00:00:00").toLocaleDateString("en-IN", {
    day: "numeric", month: "short", year: "numeric",
  });

export const formatDateTime = (d) =>
  new Date(d).toLocaleString("en-IN", {
    day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit",
  });

// stored image path -> full URL
export const imageUrl = (p) => (!p ? "" : /^https?:/.test(p) ? p : SERVER_URL + p);
