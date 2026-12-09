// Dates "YYYY-MM-DD" string ke roop mein compare hoti hain (timezone ki problem nahi aati)
const pad = (n) => String(n).padStart(2, "0");

exports.todayStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

exports.dateStr = (d) => new Date(d).toISOString().slice(0, 10);
