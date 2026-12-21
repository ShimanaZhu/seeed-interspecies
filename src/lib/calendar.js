// Calendar URLs and button labels use four-digit civil years. Do arithmetic in
// UTC so a time-zone transition cannot move the cursor to a different day.
export function moveCalendarDate(value, step = 0) {
  if (!/^(?!0000)\d{4}-\d{2}(-\d{2})?$/.test(value)) return null;
  const month = value.length === 7;
  const iso = month ? value + '-01' : value;
  const date = new Date(iso + 'T00:00:00Z');
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== iso) return null;
  if (month) date.setUTCMonth(date.getUTCMonth() + step);
  else date.setUTCDate(date.getUTCDate() + step);
  const year = date.getUTCFullYear();
  return year >= 1 && year <= 9999 ? date.toISOString().slice(0, value.length) : null;
}

const escapeText = (text) => text.replace(/([\\,;])/g, '\\$1').replace(/\r\n?|\n/g, '\\n');
const encoder = new TextEncoder();

// RFC 5545 §3.1: keep physical lines within 75 octets including the continuation
// space. Iterate code points to avoid breaking UTF-8 sequences.
function foldLine(line) {
  let output = '';
  let bytes = 0;
  for (const char of line) {
    const size = encoder.encode(char).byteLength;
    if (bytes + size > 75) {
      output += '\r\n ';
      bytes = 1;
    }
    output += char;
    bytes += size;
  }
  return output;
}

export function calendarFile(event) {
  // Catalogue dates are inclusive, while all-day DTEND is exclusive.
  const start = event.date.slice(0, 10);
  const until = moveCalendarDate(event.date.slice(-10), 1);
  const stamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  const lines = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Open Datalogger//Events//EN',
    'BEGIN:VEVENT', `UID:${escapeText(event.id)}@opendatalogger.tech`, `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${start.replaceAll('-', '')}`,
    `DTEND;VALUE=DATE:${until.replaceAll('-', '')}`,
    `SUMMARY:${escapeText(event.title)}`, `LOCATION:${escapeText(event.location)}`,
    'END:VEVENT', 'END:VCALENDAR', '',
  ];
  return 'data:text/calendar;charset=utf-8,' + encodeURIComponent(lines.map(foldLine).join('\r\n'));
}

// The schedule uses inclusive civil dates, including cross-month sessions.
export function calendarRange(date, view) {
  const month = date.slice(0, 7);
  if (view === 'day') return [date, date];
  if (view === 'week') {
    const monday = (new Date(date + 'T00:00:00Z').getUTCDay() + 6) % 7;
    return [moveCalendarDate(date, -monday) || '0001-01-01', moveCalendarDate(date, 6 - monday) || '9999-12-31'];
  }
  const next = moveCalendarDate(month, 1);
  return [month + '-01', next ? moveCalendarDate(next + '-01', -1) : '9999-12-31'];
}

export function calendarCells(date, view) {
  const [first, last] = calendarRange(date, view);
  const start = calendarRange(first, 'week')[0];
  const end = calendarRange(last, 'week')[1];
  const days = [];
  for (let day = start; day && day <= end; day = moveCalendarDate(day, 1)) days.push(day);
  while (days.length % 7) days.push(null);
  return days;
}

export function shiftPeriod(date, view, step) {
  if (view !== 'month') return moveCalendarDate(date, step * (view === 'week' ? 7 : 1));
  const month = moveCalendarDate(date.slice(0, 7), step);
  if (!month) return null;
  return moveCalendarDate(month + date.slice(7)) || calendarRange(month, 'month')[1];
}

export function matchesPeriod(event, [first, last]) {
  return event.start <= last && event.end >= first;
}

export function matchesMode(event, mode) {
  return !mode || event.mode === 'hybrid' || event.mode === mode;
}
