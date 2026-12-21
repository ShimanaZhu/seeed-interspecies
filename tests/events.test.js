import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calendarCells, calendarRange, shiftPeriod, matchesPeriod, matchesMode } from '../src/lib/calendar.js';
import { EVENT_TYPES, SESSIONS, HIGHLIGHTS } from '../src/data/event-guide.js';
import { ARCHIVE_ITEMS, ARCHIVE_FORMATS, ARCHIVE_TOPICS, FIELD_CLIPS } from '../src/data/event-archive.js';
import { OUR_VIDEOS } from '../src/data/content.js';

test('month grid starts on Monday and includes complete weeks across leap months and year boundaries', () => {
  const january = calendarCells('2027-01-14', 'month');
  assert.equal(january[0], '2026-12-28');
  assert.equal(january.at(-1), '2027-01-31');
  assert.equal(january.length, 35);
  assert.equal(calendarCells('2027-02-01', 'month').length, 28);
  assert.equal(calendarCells('2026-08-01', 'month').length, 42);
  assert.deepEqual(calendarRange('2028-02-12', 'month'), ['2028-02-01','2028-02-29']);
  assert.deepEqual(calendarRange('2026-12-31', 'week'), ['2026-12-28','2027-01-03']);
  assert.deepEqual(calendarRange('2026-12-31', 'day'), ['2026-12-31','2026-12-31']);
});

test('period navigation clamps to the end of the month without spilling into another year', () => {
  assert.equal(shiftPeriod('2027-01-31','month',1),'2027-02-28');
  assert.equal(shiftPeriod('2028-03-31','month',-1),'2028-02-29');
  assert.equal(shiftPeriod('9999-12-31','month',1),null);
  assert.equal(shiftPeriod('0001-01-01','week',-1),null);
  assert.equal(shiftPeriod('2027-01-01','day',-1),'2026-12-31');
  assert.equal(calendarCells('9999-12-31','week').length,7);
  assert.equal(calendarCells('0001-01-01','month')[0],'0001-01-01');
});

test('multi-day sessions include both endpoints and match either month only once', () => {
  const event = { start:'2026-12-30', end:'2027-01-02', mode:'hybrid' };
  for (const date of ['2026-12-30','2026-12-31','2027-01-01','2027-01-02']) {
    assert.ok(matchesPeriod(event,calendarRange(date,'day')));
    assert.ok(matchesPeriod(event,calendarRange(date,'month')));
  }
  assert.equal(matchesPeriod(event,calendarRange('2027-01-03','day')),false);
  for (const mode of ['','online','offline']) assert.ok(matchesMode(event,mode));
  assert.equal(matchesMode({ mode:'offline' },'online'),false);
});

test('all featured events and calendar filters resolve to existing, categorized sessions', () => {
  for (const event of SESSIONS) {
    assert.ok(EVENT_TYPES.some(type => type.id === event.type),event.id);
    assert.ok(event.start <= event.end);
    assert.ok(['online','offline','hybrid'].includes(event.mode));
  }
  for (const banner of HIGHLIGHTS.filter(b => b.path.startsWith('#'))) {
    assert.ok(SESSIONS.some(event => banner.path === '#' + event.id && banner.start === event.start));
  }
});

test('recordings, video tutorials and projects have distinct actions and discoverable topics', () => {
  const featured = ARCHIVE_ITEMS.slice(0,3);
  assert.deepEqual(featured.map(i => i.kind), ['recording','video','project']);
  for (const item of ARCHIVE_ITEMS) {
    assert.ok(ARCHIVE_FORMATS.some(f => f.id === item.kind));
    assert.ok(item.topics.every(topic => ARCHIVE_TOPICS.some(t => t.id === topic)));
    if (item.kind === 'project') {
      assert.match(item.path,/^\/projects\//);
      assert.equal(item.source, undefined);
    }
  }
  const videos = [...ARCHIVE_ITEMS.filter(i => i.kind === 'video'), ...FIELD_CLIPS];
  assert.deepEqual(videos.map(i => i.id).sort(), OUR_VIDEOS.map(i => i.id).sort());
  const forest = ARCHIVE_ITEMS.filter(i => i.topics.includes('forest'));
  assert.ok(forest.some(i => i.kind === 'video' && i.source));
  assert.ok(forest.some(i => i.kind === 'project'));
});
