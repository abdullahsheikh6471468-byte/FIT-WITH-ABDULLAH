/* ============================================================
   storage.js — Progress Tracker (LocalStorage + SVG Chart)
   ============================================================ */

const STORAGE_KEY = 'fwa_progress_entries';
let currentMetric = 'weight';

/** Read all saved progress entries, sorted oldest -> newest */
function getProgressEntries(){
  try{
    const raw = localStorage.getItem(STORAGE_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return arr.sort((a,b) => new Date(a.date) - new Date(b.date));
  }catch(e){
    console.error('Could not read progress entries', e);
    return [];
  }
}

/** Save a new progress entry */
function saveProgressEntry(entry){
  const entries = getProgressEntries();
  entries.push(entry);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

/** Render the log list under the chart */
function renderProgressLog(){
  const logEl = document.getElementById('progressLog');
  if(!logEl) return;
  const entries = getProgressEntries().slice().reverse();

  if(entries.length === 0){
    logEl.innerHTML = '<div class="log-empty">No entries yet — log your first stats to start tracking.</div>';
    return;
  }

  logEl.innerHTML = entries.map(e => {
    const d = new Date(e.date);
    const dateStr = d.toLocaleDateString('en-GB', { day:'2-digit', month:'short', year:'numeric' });
    return `<div class="log-row">
      <span>${dateStr}</span>
      <span>${e.weight ? e.weight+'kg' : '—'} · BF ${e.bodyFat ? e.bodyFat+'%' : '—'} · Waist ${e.waist ? e.waist+'in' : '—'}</span>
    </div>`;
  }).join('');
}

/** Draw a simple responsive SVG line chart for the selected metric */
function renderProgressChart(){
  const svg = document.getElementById('progressChart');
  if(!svg) return;

  const entries = getProgressEntries().filter(e => e[currentMetric] !== null && e[currentMetric] !== undefined && e[currentMetric] !== '');
  svg.innerHTML = '';

  const W = 600, H = 260, PAD = 36;

  if(entries.length < 1){
    svg.innerHTML = `<text x="${W/2}" y="${H/2}" fill="#6E6E6E" font-size="14" text-anchor="middle" font-family="monospace">No data yet for this metric</text>`;
    return;
  }

  const values = entries.map(e => parseFloat(e[currentMetric]));
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = (max - min) || 1;

  const stepX = entries.length > 1 ? (W - PAD*2) / (entries.length - 1) : 0;

  const points = values.map((v, i) => {
    const x = PAD + (entries.length > 1 ? i * stepX : (W-PAD*2)/2);
    const y = H - PAD - ((v - min) / range) * (H - PAD*2);
    return { x, y, v };
  });

  // Grid lines
  let gridSvg = '';
  for(let i=0;i<=4;i++){
    const y = PAD + i * ((H - PAD*2)/4);
    gridSvg += `<line x1="${PAD}" y1="${y}" x2="${W-PAD}" y2="${y}" stroke="rgba(255,255,255,0.06)" stroke-width="1"/>`;
  }

  // Path
  let pathD = `M ${points[0].x} ${points[0].y}`;
  points.slice(1).forEach(p => { pathD += ` L ${p.x} ${p.y}`; });

  // Area fill
  let areaD = pathD + ` L ${points[points.length-1].x} ${H-PAD} L ${points[0].x} ${H-PAD} Z`;

  let dotsSvg = points.map(p => `<circle cx="${p.x}" cy="${p.y}" r="4" fill="#00E5FF" stroke="#0B0B0B" stroke-width="2"/>`).join('');
  let labelsSvg = points.map((p,i) => {
    if(entries.length > 8 && i % 2 !== 0) return '';
    return `<text x="${p.x}" y="${H-10}" fill="#6E6E6E" font-size="9" text-anchor="middle" font-family="monospace">${new Date(entries[i].date).toLocaleDateString('en-GB',{day:'2-digit',month:'short'})}</text>`;
  }).join('');

  svg.innerHTML = `
    <defs>
      <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#00E5FF" stop-opacity="0.35"/>
        <stop offset="100%" stop-color="#00E5FF" stop-opacity="0"/>
      </linearGradient>
    </defs>
    ${gridSvg}
    <path d="${areaD}" fill="url(#chartGrad)" stroke="none"/>
    <path d="${pathD}" fill="none" stroke="#00E5FF" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
    ${dotsSvg}
    ${labelsSvg}
  `;
}

function initProgressTracker(){
  const form = document.getElementById('progressForm');
  if(!form) return;

  form.addEventListener('submit', function(e){
    e.preventDefault();
    const entry = {
      date: new Date().toISOString(),
      weight: document.getElementById('pWeight').value || null,
      bodyFat: document.getElementById('pBodyFat').value || null,
      waist: document.getElementById('pWaist').value || null,
      chest: document.getElementById('pChest').value || null,
      arms: document.getElementById('pArms').value || null,
      legs: document.getElementById('pLegs').value || null,
    };

    if(!entry.weight && !entry.bodyFat && !entry.waist && !entry.chest && !entry.arms && !entry.legs){
      showToast('Please fill in at least one field.');
      return;
    }

    saveProgressEntry(entry);
    form.reset();
    renderProgressLog();
    renderProgressChart();
    showToast('Progress entry saved!');
  });

  document.querySelectorAll('#chartMetricSelect button').forEach(btn => {
    btn.addEventListener('click', function(){
      document.querySelectorAll('#chartMetricSelect button').forEach(b => b.classList.remove('active'));
      this.classList.add('active');
      currentMetric = this.dataset.metric;
      renderProgressChart();
    });
  });

  renderProgressLog();
  renderProgressChart();

  // Redraw chart on resize for crisp responsiveness
  window.addEventListener('resize', debounce(renderProgressChart, 200));
}

function debounce(fn, delay){
  let t;
  return function(...args){
    clearTimeout(t);
    t = setTimeout(() => fn.apply(this, args), delay);
  };
}
