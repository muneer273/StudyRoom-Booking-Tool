// Date helpers. The API sends local times without a time zone ("2026-11-02T10:00:00").

const dayFormat = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
const longDayFormat = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
const timeFormat = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit' });
const stampFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

export const formatDay = (value) => dayFormat.format(new Date(value));
export const formatLongDay = (value) => longDayFormat.format(new Date(value));
export const formatTime = (value) => timeFormat.format(new Date(value));
export const formatStamp = (value) => stampFormat.format(new Date(value));
export const formatTimeRange = (start, end) => `${formatTime(start)}–${formatTime(end)}`;

const pad = (n) => String(n).padStart(2, '0');

/** Date -> "YYYY-MM-DDTHH:mm" for <input type="datetime-local">. */
export function toInputDateTime(value) {
  const d = new Date(value);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** "YYYY-MM-DDTHH:mm" from the input -> "YYYY-MM-DDTHH:mm:00" for the API. */
export const fromInputDateTime = (value) => (value.length === 16 ? `${value}:00` : value);

/** Tomorrow at the given hour, as an input value. Used as the default start of a new booking. */
export function tomorrowAt(hour) {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  d.setHours(hour, 0, 0, 0);
  return toInputDateTime(d);
}

export const plural = (count, one, many) => `${count} ${count === 1 ? one : many}`;
