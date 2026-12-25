const INR = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
const COUNT = new Intl.NumberFormat('en-IN');
/** Meetups are local events, so they always show Indian time, wherever the reader is. */
const MEETUP_TIME = new Intl.DateTimeFormat('en-IN', { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' });

export function formatInr(rupees: number): string {
  return INR.format(rupees);
}

export function formatCount(value: number): string {
  return COUNT.format(value);
}

/** Member and bag numbers are always shown with four digits: #0127. */
export function formatMemberNumber(value: number): string {
  return `#${String(value).padStart(4, '0')}`;
}

export function formatMeetupTime(iso: string): string {
  return MEETUP_TIME.format(new Date(iso));
}

export function percent(part: number, total: number): number {
  if (total <= 0) return 0;
  return Math.round((part * 100) / total);
}
