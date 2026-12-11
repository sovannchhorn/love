export const ALBUMS = [
  'Our First Date',
  'Beautiful Memories',
  'Adventures Together',
  'Special Moments',
  'My Favorite Person',
  'Forever With You',
];

const VIDEO_EXT_RE = /\.(mp4|webm|mov|m4v|ogv)(?:$|\?)/i;

export const isVideoFile = (file) => Boolean(file && VIDEO_EXT_RE.test(file));

export function formatDate(iso) {
  if (!iso) return '';
  return new Date(`${iso}T00:00:00`).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
}

/** Years, months and days between a start date and now. */
export function elapsed(startIso, now) {
  const start = new Date(`${startIso}T00:00:00`);
  let years = now.getFullYear() - start.getFullYear();
  let months = now.getMonth() - start.getMonth();
  let days = now.getDate() - start.getDate();
  if (days < 0) {
    months -= 1;
    days += new Date(now.getFullYear(), now.getMonth(), 0).getDate();
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }
  return { years, months, days, hours: now.getHours(), minutes: now.getMinutes(), seconds: now.getSeconds() };
}

/** Next occurrence (today counts) of a month/day, month is 0-based. */
export function nextOccurrence(month, day, now) {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const date = new Date(now.getFullYear(), month, day);
  if (date < today) date.setFullYear(date.getFullYear() + 1);
  return date;
}
