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
