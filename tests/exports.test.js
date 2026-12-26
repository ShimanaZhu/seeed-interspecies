import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calendarFile, moveCalendarDate } from '../src/lib/calendar.js';
import { UPCOMING_EVENTS } from '../src/data/content.js';

test('month and arrow navigation stay within four-digit civil years', () => {
  assert.equal(moveCalendarDate('9999-12', 1), null);
  assert.equal(moveCalendarDate('9999-12-31', 1), null);
  assert.equal(moveCalendarDate('9999-12-25', 7), null);
  assert.equal(moveCalendarDate('0001-01', -1), null);
  assert.equal(moveCalendarDate('0001-01-01', -1), null);
  assert.equal(moveCalendarDate('0001-01-07', -7), null);
  assert.equal(moveCalendarDate('0099-12', 1), '0100-01');
  assert.equal(moveCalendarDate('2026-12-30', 7), '2027-01-06');
  assert.equal(moveCalendarDate('2028-03-01', -1), '2028-02-29');
  for (const key of [null, '0000-01', '2027-02-29', '2026-13', '2026-00', '10000-01']) {
    assert.equal(moveCalendarDate(key), null);
  }
});

const decode = event => decodeURIComponent(calendarFile(event).split(',')[1]);
test('all-day calendars include every scheduled date and terminate with CRLF', () => {
  const example = { id:'test', title:'Test', location:'Test', date:'2028-02-28 — 2028-03-01' };
  for (const event of [example, ...UPCOMING_EVENTS]) {
    const [start, last = start] = event.date.split(' — ');
    const next = new Date(Date.parse(last) + 86400000).toISOString().slice(0, 10);
    const file = decode(event);
    assert.ok(file.includes('DTSTART;VALUE=DATE:' + start.replaceAll('-', '')));
    assert.ok(file.includes('DTEND;VALUE=DATE:' + next.replaceAll('-', '')));
    assert.ok(file.endsWith('END:VCALENDAR\r\n'));
  }
});

test('calendar text escapes CR, LF, CRLF and delimiters, and folds on UTF-8 boundaries', () => {
  const prefix = 'A'.repeat(66); // 74 bytes with SUMMARY: before a multibyte character.
  const title = prefix + '观鸟🪶'.repeat(25);
  const file = decode({
    id: 'test', date: '2026-12-31', title,
    location: 'Site A\rATTENDEE:someone\nB\r\nC, D; E\\F',
  });
  for (const line of file.split('\r\n')) {
    assert.ok(Buffer.byteLength(line, 'utf8') <= 75);
    assert.doesNotMatch(line, /[\r\n]/);
  }
  const lines = file.replaceAll('\r\n ', '').split('\r\n');
  assert.ok(lines.includes('SUMMARY:' + title));
  assert.ok(lines.includes('LOCATION:Site A\\nATTENDEE:someone\\nB\\nC\\, D\\; E\\\\F'));
  assert.ok(lines.includes('DTEND;VALUE=DATE:20270101'));
});
