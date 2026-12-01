const SLUGS: Record<string, string> = {
  "morning-stack": "Morning",
  "gym-arc": "Gym",
  "deep-work": "Deep work",
  "sleep-mode": "Sleep",
};

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export function stackLabel(name: string) {
  if (SLUGS[name]) return SLUGS[name];
  if (name.includes("-") && name === name.toLowerCase()) {
    return name
      .split("-")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  }
  return name;
}

export function habitLabel(name: string) {
  if (!name) return name;
  const first = name.charAt(0);
  if (first >= "a" && first <= "z") return first.toUpperCase() + name.slice(1);
  return name;
}

export function longDate(iso: string) {
  const [year, month, day] = iso.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return `${WEEKDAYS[date.getUTCDay()]}, ${day} ${MONTHS[month - 1]}`;
}

export function progressLine(label: string, done: number, total: number, dayTotal: number) {
  if (dayTotal === 0) return "Add a habit to start the day.";
  if (total === 0) return "This stack is empty.";
  if (done >= total) return `${label} is done.`;
  if (done > 0 && done / total >= 0.5) return `Halfway through ${label}.`;
  const left = total - done;
  return `${left} left in ${label}.`;
}
