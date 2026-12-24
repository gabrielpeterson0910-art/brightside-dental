/** One calendar for the whole site: the openings card and the booking form read the same rules. */
export const TIMES = ["7:30 AM", "8:00 AM", "9:30 AM", "10:45 AM", "1:00 PM", "2:15 PM", "3:30 PM", "4:45 PM"];

export function ymd(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function to24(t: string) {
  const [hm, ap] = t.split(" ");
  const parts = hm.split(":").map(Number);
  let h = parts[0];
  if (ap === "PM" && h !== 12) h += 12;
  if (ap === "AM" && h === 12) h = 0;
  return { h, m: parts[1] };
}

/** Weekends, New Year, July 4, Thanksgiving and Christmas. */
export function isClosed(d: Date) {
  const dow = d.getDay(), m = d.getMonth(), day = d.getDate();
  if (dow === 0 || dow === 6) return true;
  if ((m === 0 && day === 1) || (m === 6 && day === 4) || (m === 11 && day === 25)) return true;
  return m === 10 && dow === 4 && day >= 22 && day <= 28;
}

export function availableTimes(d: Date) {
  // deterministic "booked" slots, so the sample calendar looks lived in
  if (isClosed(d)) return [];
  const seed = d.getDate() * 7 + d.getMonth();
  const list = d.getDay() === 5 ? TIMES.slice(0, 5) : TIMES;
  return list.filter((_, i) => (seed + i * 3) % 5 !== 0);
}

/** The next three openings, always counted from today: two on the first open day, one on the day after. */
export function nextSlots(from = new Date()) {
  const out: { label: string; iso: string }[] = [];
  const d = new Date(from.getFullYear(), from.getMonth(), from.getDate(), 12);
  for (let i = 0; i < 21 && out.length < 3; i++) {
    d.setDate(d.getDate() + 1);
    const times = availableTimes(d);
    const pick = out.length === 0 ? [times[1], times[times.length - 1]] : [times[0]];
    for (const t of pick) {
      if (!t || out.length >= 3) continue;
      const { h, m } = to24(t);
      const day = d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
      out.push({ label: `${day} · ${t}`, iso: `${ymd(d)}T${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}` });
    }
  }
  return out;
}
