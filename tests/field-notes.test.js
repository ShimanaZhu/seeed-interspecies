import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FIELD_NOTES, NOTE_TOPICS, NOTE_KINDS, READING, PROJECT_READING } from '../src/data/field-notes.js';
import { THEMES } from '../src/data/themes.js';
import { APPLICATIONS } from '../src/data/applications.js';
import { PROJECT_BY_ID } from '../src/data/projects.js';
import { UPCOMING_EVENTS } from '../src/data/content.js';
import { SOURCES } from '../src/data/network.js';

test('editorial records have unique anchors, project names and resolvable bilingual content', () => {
  for (const key of ['id', 'name']) {
    assert.equal(new Set(FIELD_NOTES.map(note => note[key])).size, FIELD_NOTES.length);
  }
  for (const note of FIELD_NOTES) {
    assert.match(note.id, /^[a-z0-9-]+$/);
    assert.ok(!('ai' in note || 'review' in note), note.id);
    const topic = NOTE_TOPICS.find(topic => topic.id === note.topic);
    assert.ok(THEMES.some(theme => theme.id === note.theme), note.id);
    for (const pair of [topic, topic.caption, NOTE_KINDS[note.kind], note.title, note.body, note.check, ...note.steps || []]) {
      for (const lang of ['zh', 'en']) assert.ok(pair[lang]?.trim(), note.id);
    }
  }
});

test('every source is a direct Seeed article, including reports attached to existing applications', () => {
  const links = [...Object.values(READING), ...Object.values(PROJECT_READING)];
  assert.equal(new Set(links).size, links.length);
  for (const link of links) {
    const url = new URL(link);
    assert.equal(url.origin, 'https://www.seeedstudio.com');
    assert.match(url.pathname, /^\/blog\/\d{4}\/\d{2}\/\d{2}\/[a-z0-9-]+\/$/);
    assert.equal(url.search + url.hash, '');
  }
  assert.deepEqual(new Set(FIELD_NOTES.map(n => n.source)), new Set(Object.keys(READING)));
  for (const topic of NOTE_TOPICS) {
    assert.ok(READING[topic.credit], topic.id);
    assert.ok(FIELD_NOTES.some(n => n.topic === topic.id && n.source === topic.credit), topic.id);
  }
  for (const id of Object.keys(PROJECT_READING)) {
    assert.ok(PROJECT_BY_ID[id] && APPLICATIONS.some(a => a.project === id));
  }
});

test('editorial items do not create live data sources, research projects or calendar sessions', () => {
  for (const note of FIELD_NOTES) {
    assert.ok(!PROJECT_BY_ID[note.id]);
    assert.ok(!SOURCES.some(source => source.id === note.id));
    assert.ok(!UPCOMING_EVENTS.some(event => event.id === note.id));
    assert.equal(note.kind === 'workshop', note.topic === 'workshop');
    if (note.kind === 'workshop') {
      assert.ok(note.steps.length >= 3);
      for (const key of ['start', 'end', 'registration']) assert.ok(!(key in note));
    }
  }
});
