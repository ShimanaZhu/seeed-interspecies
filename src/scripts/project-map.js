/**
 * Shared deployment map (Home step 02 and the Projects page).
 * Ocean-tile Leaflet map with the original wave-ring pins and glass float card,
 * plus animated dashed connection lines between deployments (Home).
 *
 * Mounted by src/components/ProjectMap.astro. Leaflet is imported only when the map
 * scrolls near the viewport. Scroll-wheel zoom stays off so the page never gets trapped.
 *
 * Each mounted map is exposed as window.__projectMaps[id] = { setVisible(ids), setHighlight(ids) } and
 * (setVisible removes pins; setHighlight keeps every pin but dims those outside `ids`, null = none dimmed)
 * announces itself with a `project-map-ready` event (detail: { id }).
 */
// Connection pairs from the original single-page map (main: src/components/Cases.astro).
import { track } from './analytics.js';

const CONNECTIONS = [
  ['tnc', 'crayfish'], ['crayfish', 'bhutan'], ['bhutan', 'mothbox-panama'], ['mothbox-panama', 'buzzcam'],
  ['buzzcam', 'mothbox-peru'], ['mothbox-panama', 'mothbox-yellowstone'], ['mothbox-yellowstone', 'collarid'],
  ['collarid', 'olfactory'], ['bhutan', 'lifescience'], ['collarid', 'tnc'], ['collarid', 'buzzcam'],
];

const getLang = () => (window.__i18n && window.__i18n.lang) || 'zh';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const canHover = () => window.matchMedia && window.matchMedia('(hover: hover)').matches;
const coarse = () => window.matchMedia && window.matchMedia('(pointer: coarse)').matches;

window.__projectMaps = window.__projectMaps || {};

function mount(root) {
  const id = root.dataset.mapId;
  const payload = JSON.parse(root.querySelector('script[type="application/json"]').textContent);
  const { projects, thumbs, base, connections } = payload;
  const mapEl = root.querySelector('.project-map');
  const card = root.querySelector('.map-float-card');
  const cardBody = root.querySelector('.map-float-card-body');
  const markers = {};
  let map = null;
  let L = null;
  let active = null;
  let pendingVisible = null;
  let pendingHighlight = null;
  let lines = [];

  const fillCard = (p) => {
    const lang = getLang();
    const t = (k) => (lang === 'en' ? p[k] : p[k + 'Zh'] || p[k]);
    card.href = `${base}/projects/${p.id}/`;
    cardBody.innerHTML =
      (thumbs[p.id] ? `<img src="${thumbs[p.id]}" alt="" class="map-card-thumb">` : '') +
      `<span class="badge tone-${p.tone}">${esc(t('status'))}</span>` +
      `<span class="map-card-title">${esc(t('name'))}</span>` +
      `<span class="map-card-place">${esc(t('location'))}</span>` +
      `<span class="map-card-summary">${esc(t('summary'))}</span>` +
      `<span class="map-card-go link-go go">${lang === 'en' ? 'Open project' : '查看项目'}</span>`;
  };

  const place = (marker) => {
    const rect = map.getContainer().getBoundingClientRect();
    const pt = map.latLngToContainerPoint(marker.getLatLng());
    const cw = card.offsetWidth || 260;
    const ch = card.offsetHeight || 200;
    const m = 12;
    let left = pt.x + 24;
    let top = pt.y - ch - 16;
    if (top < m) top = pt.y + 24;
    if (left + cw > rect.width - m) left = pt.x - cw - 24;
    if (left < m) left = m;
    if (top + ch > rect.height - m) top = Math.max(m, rect.height - ch - m);
    card.style.left = `${left}px`;
    card.style.top = `${top}px`;
  };

  const select = (marker) => {
    Object.values(markers).forEach(m => m.getElement()?.classList.toggle('is-selected', m === marker));
  };
  const show = (p, marker) => {
    fillCard(p);
    card.classList.add('visible');
    place(marker);
    active = marker;
    select(marker);
  };
  const hide = () => { card.classList.remove('visible'); active = null; select(null); };

  function setVisible(ids) {
    pendingVisible = ids;
    if (!map) return;
    const set = ids ? new Set(ids) : null;
    projects.forEach(p => {
      const m = markers[p.id];
      if (!m) return;
      if (!set || set.has(p.id)) map.addLayer(m); else map.removeLayer(m);
    });
    lines.forEach(l => {
      const on = !set || (set.has(l.a) && set.has(l.b));
      if (on) map.addLayer(l.layer); else map.removeLayer(l.layer);
    });
    if (active && set && !set.has(active.options.projectId)) hide();
    setHighlight(pendingHighlight);
  }

  function setHighlight(ids) {
    pendingHighlight = ids;
    if (!map) return;
    const set = ids ? new Set(ids) : null;
    projects.forEach(p => {
      const el = markers[p.id]?.getElement();
      if (!el) return;
      const dim = !!set && !set.has(p.id);
      el.classList.toggle('pin-dim', dim);
      el.classList.toggle('pin-focus', !!set && !dim);
      markers[p.id].setZIndexOffset(dim ? -1000 : set ? 1000 : 0);
    });
    lines.forEach(l => {
      const el = l.layer.getElement();
      if (el) el.classList.toggle('pin-dim', !!set && !(set.has(l.a) && set.has(l.b)));
    });
  }

  async function init() {
    const [leaflet, leafletCss] = await Promise.all([import('leaflet'), import('leaflet/dist/leaflet.css?inline')]);
    if (!document.getElementById('leaflet-css')) {
      const style = document.createElement('style');
      style.id = 'leaflet-css';
      style.textContent = leafletCss.default;
      document.head.appendChild(style);
    }
    L = leaflet.default;
    map = L.map(mapEl, {
      scrollWheelZoom: false,
      zoomControl: true,
      attributionControl: true,
      worldCopyJump: true,
      minZoom: 1,
      maxZoom: 15,
      maxBounds: [[-85, -200], [85, 200]],
      maxBoundsViscosity: 0.8,
      tap: true,
    }).setView([18, 10], 2);
    map.attributionControl.setPrefix(false);
    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Ocean/World_Ocean_Base/MapServer/tile/{z}/{y}/{x}', { maxZoom: 15, attribution: '&copy; Esri' }).addTo(map);
    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Ocean/World_Ocean_Reference/MapServer/tile/{z}/{y}/{x}', { maxZoom: 15, className: 'map-ref-labels' }).addTo(map);

    if (connections) {
      const byId = Object.fromEntries(projects.map(p => [p.id, p]));
      CONNECTIONS.forEach(([a, b]) => {
        if (!byId[a] || !byId[b]) return;
        const layer = L.polyline([byId[a].coords, byId[b].coords], {
          className: 'map-connection', color: '#8FC31F', weight: 1.5, opacity: 0.75, dashArray: '4 7', interactive: false,
        }).addTo(map);
        lines.push({ a, b, layer });
      });
    }

    projects.forEach(p => {
      const icon = L.divIcon({
        className: '',
        html: `<div class="pin-marker ${p.tone}"><div class="wave-ring"></div><div class="wave-ring"></div><div class="wave-ring"></div><div class="dot"></div></div>`,
        iconSize: coarse() ? [44, 44] : [40, 40],
        iconAnchor: coarse() ? [22, 22] : [20, 20],
      });
      const marker = L.marker(p.coords, { icon, title: getLang() === 'en' ? p.name : p.nameZh, keyboard: true, riseOnHover: true, projectId: p.id });
      markers[p.id] = marker;
      // Keyboard: focusing a pin opens its card, leaving it closes the card.
      marker.on('add', () => {
        const el = marker.getElement();
        if (!el || el.dataset.kb) return;
        el.dataset.kb = '1';
        let byKeyboard = false;
        el.addEventListener('focus', () => { byKeyboard = el.matches(':focus-visible'); if (byKeyboard) show(p, marker); });
        el.addEventListener('blur', () => { if (byKeyboard && active === marker) hide(); byKeyboard = false; });
      });
      marker.addTo(map);
      marker.on('mouseover', () => { if (canHover()) show(p, marker); });
      marker.on('mouseout', () => {
        if (!canHover()) return;
        setTimeout(() => { if (active === marker && !card.matches(':hover')) hide(); }, 160);
      });
      marker.on('click', (e) => {
        // Hover devices and keyboard (Enter): the card is already open, so this goes to the project.
        // Touch devices: the first tap opens the card; tapping the card opens the project.
        const byKey = e?.originalEvent?.type?.startsWith('key');
        if (canHover() || byKey) {
          track('project_click', { case_id: p.id, case_source: 'map_pin' });
          window.location.href = `${base}/projects/${p.id}/`;
          return;
        }
        if (active === marker) { hide(); return; }
        show(p, marker);
        track('project_map_preview', { case_id: p.id, case_source: 'map_pin' });
      });
    });

    map.fitBounds(L.latLngBounds(projects.map(p => p.coords)), { padding: [28, 28], maxZoom: 3 });
    map.on('move zoom', () => { if (active) place(active); });
    map.on('click', () => hide());
    card.addEventListener('mouseleave', () => { if (canHover()) hide(); });
    setVisible(pendingVisible);
    setHighlight(pendingHighlight);
    root.classList.add('map-ready');
    window.dispatchEvent(new CustomEvent('project-map-ready', { detail: { id } }));
  }

  window.__projectMaps[id] = { setVisible, setHighlight };

  let started = false;
  const start = () => {
    if (started) return;
    started = true;
    init().catch(err => { console.error('Map failed to load', err); });
  };
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      if (entries.some(e => e.isIntersecting)) { io.disconnect(); start(); }
    }, { rootMargin: '600px 0px' });
    io.observe(mapEl);
  } else {
    start();
  }
  document.addEventListener('lang-change', () => { if (active) hide(); });
}

document.querySelectorAll('[data-project-map]').forEach(mount);
