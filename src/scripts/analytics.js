const base = import.meta.env.BASE_URL.replace(/\/+$/, '');
const group = window.__odlContentGroup || 'home';
const pagePath = location.pathname.slice(base.length);
const joinTypes = new Set(['early', 'sensor', 'project', 'contribute', 'node', 'access', 'application', 'event']);
let language = window.__odlLang?.lang || document.documentElement.lang.split('-')[0];

export function track(name, params = {}) {
  try {
    window.gtag?.('event', name, {
      content_group: group,
      tracking_version: 'odl_v2',
      ui_language: language,
      ...params,
    });
  } catch {}
}

window.odlTrack = track;

function projectId(path) {
  const match = path.match(/^\/projects\/([\w-]+)\/?$/);
  return match && match[1] !== 'orgs' ? match[1] : '';
}

function pageView(contentGroup = group) {
  const title = document.querySelector('title')?.dataset[language] || document.title;
  track('page_view', { page_title: title, content_group: contentGroup });
}

pageView();
document.addEventListener('odl:pageview', event => pageView(event.detail?.content_group));
if (group === 'project_detail' && projectId(pagePath)) {
  track('project_view', { case_id: projectId(pagePath) });
}

document.addEventListener('lang-change', event => {
  const next = event.detail?.lang;
  if (!next || next === language) return;
  language = next;
  track('language_switch');
});

const sections = Array.from(document.querySelectorAll(
  'main section[id], section#join, #design, #tiers, #classify, #field-videos, #contribute, #guide, #pathways, #browse, #full-interview, [data-odl-section]'
)).map((element, index) => ({ element, id: element.dataset.odlSection || element.id, index: index + 1 }));
const seen = new Set();
const steps = [25, 50, 75, 100];
let scheduled = false;

function measure() {
  scheduled = false;
  if (document.hidden) return;
  for (const { element, id, index } of sections) {
    if (seen.has(id)) continue;
    const rect = element.getBoundingClientRect();
    const visible = Math.min(rect.bottom, innerHeight) - Math.max(rect.top, 0);
    if (!rect.width || !rect.height || visible < Math.min(rect.height, innerHeight) * 0.35) continue;
    seen.add(id);
    track('section_view', { section_id: id, section_index: index });
  }
  const distance = document.documentElement.scrollHeight - innerHeight;
  if (distance <= 0) return;
  while (steps.length && scrollY + 1 >= distance * steps[0] / 100) {
    track('scroll_depth', { percent: String(steps.shift()) });
  }
}

function scheduleMeasure() {
  if (scheduled) return;
  scheduled = true;
  requestAnimationFrame(measure);
}

window.addEventListener('scroll', scheduleMeasure, { passive: true });
window.addEventListener('load', scheduleMeasure);
window.addEventListener('resize', scheduleMeasure);
document.addEventListener('visibilitychange', scheduleMeasure);
if ('ResizeObserver' in window) {
  const resizes = new ResizeObserver(scheduleMeasure);
  resizes.observe(document.body);
  for (const { element } of sections) resizes.observe(element);
}
scheduleMeasure();

function trackLink(link) {
  const tagged = link.dataset.odlCta;
  if (link.matches('#schedule a[download]')) {
    track('calendar_download', { content_id: link.closest('[data-series]')?.id });
    return;
  }
  if (link.id === 'join-recipient') return;
  if (link.matches('[data-link]')) {
    track('cta_click', { cta_id: 'community_resource' });
    return;
  }
  if (link.protocol === 'mailto:') {
    track('cta_click', { cta_id: tagged || 'email_click', link_domain: 'email' });
    return;
  }
  if (!['https:', 'http:'].includes(link.protocol)) return;
  const host = link.hostname.replace(/^www\./, '');
  if (tagged) track('cta_click', { cta_id: tagged, link_domain: host });
  if (link.origin !== location.origin) {
    track('outbound_click', { link_domain: host });
    return;
  }

  const path = link.pathname.slice(base.length);
  const fragment = link.hash.slice(1);
  if (path === pagePath && fragment && link.search === location.search && document.getElementById(fragment)) {
    if (!tagged) track('nav_click', { section_id: fragment.slice(0, 100) });
    return;
  }
  const project = projectId(path);
  if (project && path !== pagePath) {
    const source = link.closest('[data-project-map]') ? 'map_card' : link.closest('#finder') ? 'search' : 'list';
    track('project_click', { case_id: project, case_source: source });
  } else if (path === '/join/') {
    const type = new URLSearchParams(link.search).get('type');
    track('join_click', { join_type: joinTypes.has(type) ? type : 'general', cta_id: tagged || 'join_link' });
  } else if (link.matches('.site-pin[data-site]')) {
    track('source_map_click', { content_id: link.dataset.site });
  } else if (!tagged && !link.closest('.leaflet-control')) {
    const destination = link.dataset.tab || path || '/';
    track('nav_click', { section_id: destination.slice(0, 100) });
  }
}

document.addEventListener('click', event => {
  if (!(event.target instanceof Element)) return;
  const target = event.target.closest('a[href], button, [data-odl-cta]');
  if (!target || target.matches(':disabled')) return;
  if (target instanceof HTMLAnchorElement) {
    trackLink(target);
    return;
  }
  if (target.dataset.odlCta) track('cta_click', { cta_id: target.dataset.odlCta });
  if (target.matches('[aria-pressed="true"]')) return;
  if (target.matches('[data-sensor-type]')) track('sensor_filter', { filter_tag: target.dataset.sensorType });
  if (target.matches('#browse [data-filter]')) track('note_filter', { filter_tag: target.dataset.filter || 'all' });
  if (target.matches('#library [data-filter]')) track('paper_filter', { filter_tag: target.dataset.filter || 'all' });
  if (target.matches('#library [data-paper-species]')) track('paper_filter', { filter_tag: 'species:' + (target.dataset.paperSpecies || 'all') });
  if (target.matches('#filters [data-kind]')) track('community_filter', { filter_tag: 'forum:' + target.dataset.kind });
  if (target.matches('[data-gallery] [data-key]')) track('community_filter', { filter_tag: 'works:' + target.dataset.key });
  if (target.matches('[data-events] [data-filter]')) track('event_filter', { filter_tag: 'community:' + target.dataset.filter });
  if (target.matches('#feed [data-kind]')) {
    track('event_filter', { filter_tag: target.closest('[data-group]').dataset.group + ':' + target.dataset.kind });
  }
}, true);

document.addEventListener('change', event => {
  const target = event.target;
  if (target.matches('#directory select[data-filter]')) {
    track('source_filter', { filter_tag: target.dataset.filter + ':' + (target.value || 'all') });
  }
  if (target.matches('#theme-filter select')) track('community_filter', { filter_tag: 'blog:' + (target.value || 'all') });
  if (target.matches('#event-mode')) track('event_filter', { filter_tag: 'mode:' + (target.value || 'all') });
  if (target.matches('#calendar [data-series] input')) {
    track('event_filter', { filter_tag: (target.checked ? 'include:' : 'exclude:') + target.value });
  }
});

document.addEventListener('toggle', event => {
  const note = event.target;
  if (note.matches('[data-group] details[id]') && note.open) {
    track('field_note_open', { content_id: note.id });
  }
}, true);
window.addEventListener('odl:challenge-complete', () => track('challenge_complete'));
