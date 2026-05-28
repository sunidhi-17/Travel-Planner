/* ============================================
   WANDERLUST TRAVEL PLANNER — Enhanced Script
   Dark theme, Toast notifications, Algo toggle,
   Canvas particles, Animated counters, Leaflet
   ============================================ */

// ── Utilities ──
const debounce = (fn, ms = 300) => {
  let timer;
  return (...args) => { clearTimeout(timer); timer = setTimeout(() => fn(...args), ms); };
};

function animateCounter(el, target, duration = 800) {
  const start = performance.now();
  const step = (now) => {
    const progress = Math.min((now - start) / duration, 1);
    const ease = 1 - (1 - progress) * (1 - progress);
    el.textContent = Math.round(target * ease);
    if (progress < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

function flashCard(card) {
  card.classList.add('flash');
  setTimeout(() => card.classList.remove('flash'), 900);
}

// ── Toast Notification System ──
function showToast(message, type = 'error', duration = 4000) {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;

  const iconSvg = type === 'success'
    ? '<svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>'
    : '<svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>';

  toast.innerHTML = `
    ${iconSvg}
    <span class="toast-msg">${message}</span>
    <button class="toast-close" aria-label="Dismiss">
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
    </button>
  `;

  // Adjust timer animation duration
  toast.querySelector('.toast-close').addEventListener('click', () => removeToast(toast));

  container.appendChild(toast);

  setTimeout(() => removeToast(toast), duration);
}

function removeToast(toast) {
  if (!toast || toast.classList.contains('removing')) return;
  toast.classList.add('removing');
  toast.addEventListener('animationend', () => toast.remove(), { once: true });
}

// ── Loading Screen ──
window.addEventListener('load', () => {
  setTimeout(() => {
    const loader = document.getElementById('loader');
    loader.classList.add('fade-out');
    loader.addEventListener('transitionend', () => { loader.style.display = 'none'; }, { once: true });
  }, 1000);
});

// ── Bokeh Particle System (Dark Theme) ──
(function initBokeh() {
  const canvas = document.getElementById('bokeh-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let particles = [];
  const COLORS = [
    'rgba(13,148,136,.3)',
    'rgba(45,212,191,.2)',
    'rgba(249,115,22,.2)',
    'rgba(245,158,11,.15)',
    'rgba(244,63,94,.12)',
    'rgba(255,255,255,.08)'
  ];
  const COUNT = 8;

  function resize() { canvas.width = window.innerWidth; canvas.height = window.innerHeight; }

  function createParticle() {
    return {
      x: Math.random() * canvas.width,
      y: canvas.height + Math.random() * 100,
      r: Math.random() * 22 + 3,
      speedY: Math.random() * 0.35 + 0.08,
      speedX: (Math.random() - 0.5) * 0.25,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      opacity: Math.random() * 0.4 + 0.1
    };
  }

  function init() {
    resize();
    particles = Array.from({ length: COUNT }, createParticle);
    particles.forEach(p => { p.y = Math.random() * canvas.height; });
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => {
      p.y -= p.speedY;
      p.x += p.speedX;
      if (p.y + p.r < 0) Object.assign(p, createParticle());
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = p.opacity;
      ctx.fill();
    });
    ctx.globalAlpha = 1;
    requestAnimationFrame(draw);
  }

  window.addEventListener('resize', debounce(resize, 200));
  init();
  draw();
})();

// ── Map Initialisation (Dark Tiles) ──
const map = L.map('map', { zoomControl: false }).setView([48.5, 8.5], 5);

L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
  attribution: '&copy; <a href="https://carto.com/">CARTO</a> &copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>',
  subdomains: 'abcd',
  maxZoom: 19
}).addTo(map);

L.control.zoom({ position: 'topright' }).addTo(map);

// ── Markers & Data ──
let cityMarkers = {};
let cityData = {};
let routeLayer = null;
let currentAlgo = 'dijkstra';

function createCityMarker(node) {
  const icon = L.divIcon({
    className: '',
    html: `<div class="marker-pulse"><span class="marker-label">${node.name}</span></div>`,
    iconSize: [14, 14],
    iconAnchor: [7, 7]
  });

  return L.marker([node.lat, node.lon], { icon })
    .addTo(map)
    .bindPopup(`
      <div style="text-align:center;padding:4px">
        <b style="font-size:1rem">${node.name}</b><br>
        <span style="color:#94A3B8;font-size:0.8rem">
          ${node.lat.toFixed(2)}°N, ${node.lon.toFixed(2)}°${node.lon >= 0 ? 'E' : 'W'}
        </span>
      </div>
    `);
}

// ── Fetch Nodes ──
async function loadNodes() {
  try {
    const res = await fetch('/api/nodes');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const { nodes } = await res.json();
    const srcSelect = document.getElementById('source-select');
    const tgtSelect = document.getElementById('target-select');
    const sorted = [...nodes].sort((a, b) => a.name.localeCompare(b.name));

    sorted.forEach(node => {
      cityData[node.id] = node;
      cityMarkers[node.id] = createCityMarker(node);
      const opt = document.createElement('option');
      opt.value = node.id;
      opt.textContent = node.name;
      srcSelect.appendChild(opt.cloneNode(true));
      tgtSelect.appendChild(opt);
    });

    restorePreferences();
    showToast('Map loaded — ' + nodes.length + ' cities ready', 'success', 3000);
  } catch (err) {
    console.error('Failed to load nodes:', err);
    showToast('Failed to connect to server. Is it running?', 'error');
  }
}
loadNodes();

// ── LocalStorage Preferences ──
function savePreferences() {
  const prefs = {
    source: document.getElementById('source-select').value,
    target: document.getElementById('target-select').value,
    mode: document.querySelector('input[name="mode"]:checked')?.value || 'time',
    budget: document.getElementById('budget').value,
    stopovers: document.getElementById('stopovers').value
  };
  try { localStorage.setItem('wanderlust_prefs', JSON.stringify(prefs)); } catch {}
}

function restorePreferences() {
  try {
    const raw = localStorage.getItem('wanderlust_prefs');
    if (!raw) return;
    const { source, target, mode, budget, stopovers } = JSON.parse(raw);
    if (source) document.getElementById('source-select').value = source;
    if (target) document.getElementById('target-select').value = target;
    if (mode) { const r = document.querySelector(`input[name="mode"][value="${mode}"]`); if (r) r.checked = true; }
    if (budget) document.getElementById('budget').value = budget;
    if (stopovers) document.getElementById('stopovers').value = stopovers;
  } catch {}
}

document.getElementById('route-form').addEventListener('input', debounce(savePreferences, 500));
document.getElementById('route-form').addEventListener('change', savePreferences);

// ── Algorithm Toggle ──
document.querySelectorAll('.algo-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.algo-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentAlgo = btn.dataset.algo;
    showToast(`Algorithm: ${btn.textContent}`, 'success', 2000);
  });
});

// ── Route Planning ──
async function planRoute() {
  const btn = document.getElementById('plan-btn');
  const source = document.getElementById('source-select').value;
  const target = document.getElementById('target-select').value;

  if (!source || !target) {
    shakeElement(btn);
    showToast('Please select both origin and destination', 'error');
    return;
  }
  if (source === target) {
    shakeElement(btn);
    showToast('Origin and destination must be different', 'error');
    return;
  }

  const mode = document.querySelector('input[name="mode"]:checked').value;
  const budgetVal = document.getElementById('budget').value;
  const budget = budgetVal ? parseFloat(budgetVal) : null;
  const stopoversRaw = document.getElementById('stopovers').value.trim();
  const stopovers = stopoversRaw ? stopoversRaw.split(',').map(s => s.trim().toLowerCase()).filter(Boolean) : null;

  btn.classList.add('loading');
  btn.querySelector('.btn-text').textContent = 'Computing';

  try {
    let data;

    if (currentAlgo === 'dijkstra') {
      const res = await fetch('/api/plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ source, target, mode, budget, stopovers })
      });
      data = await res.json();
    } else {
      // BFS or DFS
      const endpoint = currentAlgo === 'bfs' ? '/api/bfs' : '/api/dfs';
      const res = await fetch(`${endpoint}?source=${source}&target=${target}`);
      const path = await res.json();

      if (!path || path.length === 0) {
        data = { error: 'No route found with ' + currentAlgo.toUpperCase() };
      } else {
        // Build steps from path
        const steps = [];
        for (let i = 0; i < path.length - 1; i++) {
          const fromName = cityData[path[i]]?.name || path[i];
          const toName = cityData[path[i+1]]?.name || path[i+1];
          steps.push({ from: fromName, to: toName });
        }
        data = { path, steps, totalTime: '—', totalDistance: '—', totalCost: '—' };
      }
    }

    if (data.error) {
      showToast(data.error, 'error');
      return;
    }

    updateStats(data);
    drawRoute(data.path);
    buildItinerary(data.steps, data);
    savePreferences();

    const fromName = cityData[source]?.name || source;
    const toName = cityData[target]?.name || target;
    showToast(`Route found: ${fromName} → ${toName}`, 'success');
  } catch (err) {
    console.error('Route planning failed:', err);
    showToast('Failed to compute route. Please try again.', 'error');
  } finally {
    btn.classList.remove('loading');
    btn.querySelector('.btn-text').textContent = 'Explore Route';
  }
}

document.getElementById('plan-btn').addEventListener('click', planRoute);

// ── Update Stats ──
function updateStats({ totalTime, totalCost, totalDistance }) {
  const pairs = [['stat-time', totalTime], ['stat-cost', totalCost], ['stat-dist', totalDistance]];
  pairs.forEach(([id, value]) => {
    const el = document.getElementById(id);
    const card = el.closest('.stat-card');
    if (typeof value === 'number') {
      animateCounter(el, Math.round(value), 700);
    } else {
      el.textContent = value || '—';
    }
    flashCard(card);
  });
}

// ── Draw Route ──
function drawRoute(pathIds) {
  if (routeLayer) { map.removeLayer(routeLayer); routeLayer = null; }

  const latLngs = pathIds.filter(id => cityMarkers[id]).map(id => cityMarkers[id].getLatLng());
  if (latLngs.length < 2) return;

  const glow = L.polyline(latLngs, {
    color: 'rgba(13,148,136,.3)',
    weight: 14,
    lineCap: 'round',
    lineJoin: 'round'
  });

  const main = L.polyline(latLngs, {
    color: '#2DD4BF',
    weight: 3.5,
    lineCap: 'round',
    lineJoin: 'round',
    dashArray: '12 8',
    className: 'route-line-animated'
  });

  routeLayer = L.layerGroup([glow, main]).addTo(map);
  map.fitBounds(L.latLngBounds(latLngs), { padding: [80, 80], maxZoom: 7 });

  requestAnimationFrame(() => {
    document.querySelectorAll('.route-line-animated').forEach(p => {
      p.style.animation = 'dashFlow 1.5s linear infinite';
    });
  });
}

// ── Build Itinerary ──
function buildItinerary(steps, data) {
  const panel = document.getElementById('itinerary-panel');
  const list = document.getElementById('itin-list');
  list.innerHTML = '';

  if (!steps || steps.length === 0) { panel.classList.add('hidden'); return; }

  steps.forEach((step, i) => {
    const li = document.createElement('li');
    li.className = 'itin-step';
    li.style.animationDelay = `${i * 0.1}s`;
    li.innerHTML = `<span class="step-label">${step.from}</span><span class="step-arrow">→</span><span class="step-label">${step.to}</span>`;
    list.appendChild(li);
  });

  panel.classList.remove('hidden');
  document.getElementById('btn-highlights').classList.remove('hidden');
}

// ── Shake Animation ──
function shakeElement(el) {
  el.style.animation = 'none';
  el.offsetHeight;
  el.style.animation = 'shake 0.5s ease';
  el.addEventListener('animationend', () => { el.style.animation = ''; }, { once: true });

  if (!document.getElementById('shake-style')) {
    const style = document.createElement('style');
    style.id = 'shake-style';
    style.textContent = `@keyframes shake{0%,100%{transform:translateX(0)}20%{transform:translateX(-6px)}40%{transform:translateX(6px)}60%{transform:translateX(-4px)}80%{transform:translateX(4px)}}`;
    document.head.appendChild(style);
  }
}

// ── Keyboard Shortcut ──
document.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.ctrlKey && !e.metaKey) {
    const active = document.activeElement;
    if (active && (active.tagName === 'SELECT' || active.tagName === 'INPUT')) {
      e.preventDefault();
      planRoute();
    }
  }
});

// ── Resize ──
window.addEventListener('resize', debounce(() => { map.invalidateSize(); }, 250));

// ── Highlights Modal ──
const highlightsData = {
  paris: [
    { name: "Eiffel Tower", desc: "Iconic iron lattice tower on the Champ de Mars.", img: "https://images.unsplash.com/photo-1511739001486-6bfe10ce785f?auto=format&fit=crop&w=150&q=80" },
    { name: "Louvre Museum", desc: "World's largest art museum and historic monument.", img: "https://images.unsplash.com/photo-1499856871958-5b9627545d1a?auto=format&fit=crop&w=150&q=80" },
    { name: "Notre-Dame", desc: "Medieval Catholic cathedral on the Île de la Cité.", img: "https://images.unsplash.com/photo-1551009175-15bdf9dcb580?auto=format&fit=crop&w=150&q=80" }
  ],
  london: [
    { name: "Big Ben", desc: "The great bell at the Palace of Westminster.", img: "https://images.unsplash.com/photo-1529655683826-aba9b3e77383?auto=format&fit=crop&w=150&q=80" },
    { name: "London Eye", desc: "Observation wheel on the South Bank.", img: "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=150&q=80" },
    { name: "Tower Bridge", desc: "Combined bascule and suspension bridge.", img: "https://images.unsplash.com/photo-1521503160893-6e3aeb5c739a?auto=format&fit=crop&w=150&q=80" }
  ],
  berlin: [
    { name: "Brandenburg Gate", desc: "18th-century neoclassical monument.", img: "https://images.unsplash.com/photo-1560969184-10fe8719e047?auto=format&fit=crop&w=150&q=80" },
    { name: "Reichstag", desc: "Historic edifice housing the Imperial Diet.", img: "https://images.unsplash.com/photo-1579294276189-e1f4684982da?auto=format&fit=crop&w=150&q=80" },
    { name: "Berlin Wall Memorial", desc: "Memorial to the division of Berlin.", img: "https://images.unsplash.com/photo-1582194689269-0294d1b8c005?auto=format&fit=crop&w=150&q=80" }
  ],
  madrid: [
    { name: "Royal Palace", desc: "Official residence of the Spanish royal family.", img: "https://images.unsplash.com/photo-1539037116277-4db2020280eb?auto=format&fit=crop&w=150&q=80" },
    { name: "Prado Museum", desc: "Main Spanish national art museum.", img: "https://images.unsplash.com/photo-1558642084-fd07fae5282e?auto=format&fit=crop&w=150&q=80" },
    { name: "Plaza Mayor", desc: "Major public space in the heart of Madrid.", img: "https://images.unsplash.com/photo-1616086884693-01046777eb67?auto=format&fit=crop&w=150&q=80" }
  ],
  rome: [
    { name: "Colosseum", desc: "Oval amphitheatre in the centre of the city.", img: "https://images.unsplash.com/photo-1552832230-c0197dd311f5?auto=format&fit=crop&w=150&q=80" },
    { name: "Trevi Fountain", desc: "Fountain in the Trevi district.", img: "https://images.unsplash.com/photo-1526645367699-b1d3dccab3e9?auto=format&fit=crop&w=150&q=80" },
    { name: "Pantheon", desc: "Former Roman temple, now a Catholic church.", img: "https://images.unsplash.com/photo-1553508496-03770425f16e?auto=format&fit=crop&w=150&q=80" }
  ],
  amsterdam: [
    { name: "Rijksmuseum", desc: "Dutch national museum for arts and history.", img: "https://images.unsplash.com/photo-1512470876302-972faa2aa9a4?auto=format&fit=crop&w=150&q=80" },
    { name: "Anne Frank House", desc: "Writer's house and biographical museum.", img: "https://images.unsplash.com/photo-1605101258673-a8f6d3cb9dc3?auto=format&fit=crop&w=150&q=80" },
    { name: "Vondelpark", desc: "Public urban park of 47 hectares.", img: "https://images.unsplash.com/photo-1558231920-561b6c7a6e11?auto=format&fit=crop&w=150&q=80" }
  ],
  vienna: [
    { name: "Schönbrunn Palace", desc: "Summer residence of the Habsburg rulers.", img: "https://images.unsplash.com/photo-1598007792618-b80c327299a9?auto=format&fit=crop&w=150&q=80" },
    { name: "St. Stephen's Cathedral", desc: "Mother church of the Archdiocese of Vienna.", img: "https://images.unsplash.com/photo-1519782504868-8e6d2463e264?auto=format&fit=crop&w=150&q=80" },
    { name: "Belvedere Palace", desc: "Historic building complex in Vienna.", img: "https://images.unsplash.com/photo-1601053164923-3ce64c98031d?auto=format&fit=crop&w=150&q=80" }
  ],
  prague: [
    { name: "Charles Bridge", desc: "Medieval stone arch bridge over the Vltava.", img: "https://images.unsplash.com/photo-1519677100203-a0e668c92439?auto=format&fit=crop&w=150&q=80" },
    { name: "Prague Castle", desc: "Castle complex dating from the 9th century.", img: "https://images.unsplash.com/photo-1572973718037-37fb6272304f?auto=format&fit=crop&w=150&q=80" },
    { name: "Old Town Square", desc: "Historic square in the Old Town quarter.", img: "https://images.unsplash.com/photo-1536417757041-063a8a3a789a?auto=format&fit=crop&w=150&q=80" }
  ],
  barcelona: [
    { name: "Sagrada Família", desc: "Unfinished Roman Catholic minor basilica.", img: "https://images.unsplash.com/photo-1583422409516-2895a77efded?auto=format&fit=crop&w=150&q=80" },
    { name: "Park Güell", desc: "Public park with gardens and architecture.", img: "https://images.unsplash.com/photo-1523531294919-4bcd7c65e216?auto=format&fit=crop&w=150&q=80" },
    { name: "Gothic Quarter", desc: "Historic center of old Barcelona.", img: "https://images.unsplash.com/photo-1558231920-561b6c7a6e11?auto=format&fit=crop&w=150&q=80" }
  ]
};

const modal = document.getElementById('highlights-modal');
const modalCloseBtn = document.getElementById('modal-close');
const btnHighlights = document.getElementById('btn-highlights');
const modalPlacesList = document.getElementById('modal-places-list');
const modalCityName = document.getElementById('modal-city-name');

function openHighlightsModal() {
  const targetId = document.getElementById('target-select').value;
  const targetNode = cityData[targetId];
  if (!targetNode) return;

  modalCityName.textContent = targetNode.name;
  modalPlacesList.innerHTML = '';

  const places = highlightsData[targetId] || [];
  if (places.length === 0) {
    modalPlacesList.innerHTML = '<p style="text-align:center;color:#94A3B8;">No highlights found for this destination.</p>';
  } else {
    places.forEach(place => {
      const card = document.createElement('div');
      card.className = 'place-card';
      card.innerHTML = `
        <img src="${place.img}" alt="${place.name}" class="place-img" loading="lazy">
        <div class="place-info">
          <h3 class="place-name">${place.name}</h3>
          <p class="place-desc">${place.desc}</p>
        </div>
      `;
      modalPlacesList.appendChild(card);
    });
  }
  modal.classList.remove('hidden');
}

function closeHighlightsModal() { modal.classList.add('hidden'); }

btnHighlights.addEventListener('click', openHighlightsModal);
modalCloseBtn.addEventListener('click', closeHighlightsModal);
modal.addEventListener('click', (e) => { if (e.target === modal) closeHighlightsModal(); });
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !modal.classList.contains('hidden')) closeHighlightsModal();
});
