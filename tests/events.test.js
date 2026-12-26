import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calendarCells, calendarRange, shiftPeriod, matchesPeriod, matchesMode } from '../src/lib/calendar.js';
import { EVENT_TYPES, SESSIONS, HIGHLIGHTS } from '../src/data/event-guide.js';
import { ARCHIVE_ITEMS, ARCHIVE_FORMATS, ARCHIVE_TOPICS, FIELD_CLIPS } from '../src/data/event-archive.js';
import { OUR_VIDEOS, TECHSMITH_KEYNOTE, MAKER_FAIRE_SHENZHEN, INTERVIEWS, EVENT_RECAPS, UPCOMING_EVENTS } from '../src/data/content.js';
import { COMMUNITY_EVENTS } from '../src/data/community-events.js';
import { JOIN_REQUESTS } from '../src/data/join.js';
import { selectHomeNews } from '../src/data/home-news.js';
import { videoSource } from '../src/lib/media.js';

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
  for (const banner of HIGHLIGHTS) {
    if (banner.path.startsWith('#')) {
      assert.ok(SESSIONS.some(event => banner.path === '#' + event.id && banner.start === event.start));
    } else {
      assert.ok(banner.recording || banner.path.startsWith('/'), banner.id);
    }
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

test('homepage keeps playable videos and the BuzzCam interview with distinct covers', () => {
  const lead = TECHSMITH_KEYNOTE.posterImgKey;
  const rows = selectHomeNews(lead);
  assert.equal(rows.length, 3);
  assert.equal(new Set([lead, ...rows.map(row => row.thumb)]).size, 4);
  assert.ok(rows.some(row => row.id === 'mit-buzzcam-patagonia'));
  for (const row of rows.filter(row => row.kind === 'video')) {
    assert.ok(videoSource(OUR_VIDEOS.find(video => video.id === row.id)), row.id);
  }
});

test('both calendars show both days of Maker Faire Shenzhen as a recorded event', () => {
  const { id } = MAKER_FAIRE_SHENZHEN;
  for (const entries of [SESSIONS, COMMUNITY_EVENTS]) {
    const event = entries.find(entry => entry.id === id);
    assert.ok(event.recap);
    assert.equal(event.start, '2026-12-12');
    assert.equal(event.end, '2026-12-13');
  }
  const cards = ARCHIVE_ITEMS.filter(item => item.topics.includes('makerfaire'));
  assert.equal(cards.length, 1);
  assert.equal(cards[0].recapPath, '/news/recaps/' + id + '/');
  assert.ok(cards[0].source);
  assert.equal(videoSource(MAKER_FAIRE_SHENZHEN).src, HIGHLIGHTS[0].recording.src);
  assert.doesNotMatch([TECHSMITH_KEYNOTE.title, TECHSMITH_KEYNOTE.titleZh, HIGHLIGHTS[0].en, HIGHLIGHTS[0].zh].join(' '), /techsmith/i);
});

test('removed events stay out of the banners, calendars, archive and registration form', () => {
  const options = JOIN_REQUESTS.event.fields.find(field => field.param === 'event').options;
  const removed = ['fab26-interspecies-track', 'forest-hackathon-2027', 'field-workshop-shenzhen-2026', 'recap-deep-bay-deployment'];
  for (const list of [HIGHLIGHTS, SESSIONS, COMMUNITY_EVENTS, ARCHIVE_ITEMS, options, UPCOMING_EVENTS, EVENT_RECAPS]) {
    assert.ok(!list.some(item => removed.includes(item.id)));
  }
  assert.ok(!options.some(item => item.id === MAKER_FAIRE_SHENZHEN.id));
  assert.ok(options.some(item => item.id === 'host'));
});

test('the Deep Bay project and interview remain available without recap photographs', () => {
  const interview = INTERVIEWS.find(item => item.slug === 'tnc-deep-bay-wetland');
  assert.equal(interview.projectId, 'tnc');
  assert.equal(interview.eventId, undefined);
  assert.ok(!EVENT_RECAPS.some(item => item.linkedInterviewSlug === interview.slug));
  assert.ok(ARCHIVE_ITEMS.some(item => item.path === '/projects/tnc/'));
  assert.ok(ARCHIVE_ITEMS.some(item => item.path === '/news/interviews/tnc-deep-bay-wetland/'));
});
