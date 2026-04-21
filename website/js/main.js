/* ── main.js — Chart.js initialisation + IntersectionObserver ── */

document.addEventListener('DOMContentLoaded', () => {
  buildPage();
  initObserver();
  initCharts();
  animateBars();
});

// ── Build dynamic sections from data.js ─────────────────────

function buildPage() {
  buildHeroAuthors();
  buildStatsCards();
  buildAttackTable();
  buildModelCards();
  buildPerfTable();
  buildSampleDataTable();
}

function buildHeroAuthors() {
  const el = document.getElementById('hero-authors');
  if (!el) return;
  el.innerHTML = PROJECT.authors.map(a => `
    <div class="author-chip">
      <div class="author-avatar">${a.name.split(' ').map(w=>w[0]).join('').slice(0,2)}</div>
      <span>${a.name}</span>
    </div>
  `).join('');
}

function buildStatsCards() {
  const el = document.getElementById('stats-grid');
  if (!el) return;
  const items = [
    { icon: '🗄️', value: DATASET_STATS.totalRecords, label: 'Total Records',   note: 'Network flow entries',   bg: 'rgba(124,58,237,0.15)' },
    { icon: '📊', value: DATASET_STATS.features,      label: 'Input Features',  note: 'After dropping id/label',bg: 'rgba(6,182,212,0.15)' },
    { icon: '⚠️', value: DATASET_STATS.attackCategories, label: 'Attack Types', note: 'Unique attack categories',bg: 'rgba(239,68,68,0.15)' },
    { icon: '🎓', value: DATASET_STATS.trainSamples,  label: 'Train Samples',   note: 'Normal traffic only',    bg: 'rgba(16,185,129,0.15)' },
    { icon: '🧪', value: DATASET_STATS.testSamples,   label: 'Test Samples',    note: 'Mixed attack + normal',  bg: 'rgba(245,158,11,0.15)' },
    { icon: '🔒', value: '100%',                       label: 'Unsupervised',    note: 'No attack labels in train', bg: 'rgba(167,139,250,0.15)' },
  ];
  el.innerHTML = items.map((s, i) => `
    <div class="stat-card fade-up stagger-${Math.min(i+1,4)}">
      <div class="stat-icon" style="background:${s.bg}">${s.icon}</div>
      <div class="stat-value">${s.value}</div>
      <div class="stat-label">${s.label}</div>
      <div class="stat-note">${s.note}</div>
    </div>
  `).join('');
}

function buildAttackTable() {
  const el = document.getElementById('attack-table-body');
  if (!el) return;
  const total = ATTACK_DISTRIBUTION.reduce((t, d) => t + d.count, 0);
  el.innerHTML = ATTACK_DISTRIBUTION.map(d => {
    const pct = ((d.count / total) * 100).toFixed(1);
    return `
      <tr>
        <td><span style="display:inline-flex;align-items:center;gap:8px;">
          <span style="width:10px;height:10px;border-radius:50%;background:${d.color};display:inline-block;flex-shrink:0"></span>
          <strong style="color:var(--text-primary)">${d.category}</strong>
        </span></td>
        <td>${d.count.toLocaleString()}</td>
        <td><div style="display:flex;align-items:center;gap:8px;">
          <div style="flex:1;height:5px;background:rgba(255,255,255,0.08);border-radius:99px;min-width:60px;">
            <div style="height:100%;width:${pct}%;background:${d.color};border-radius:99px;"></div>
          </div>
          <span style="font-size:0.72rem;color:var(--text-muted);min-width:36px">${pct}%</span>
        </div></td>
        <td style="color:var(--text-muted);max-width:200px;">${d.desc}</td>
      </tr>`;
  }).join('');
}

function buildModelCards() {
  const el = document.getElementById('model-cards');
  if (!el) return;
  const typeClass = { 'Baseline 1':'badge-baseline', 'Baseline 2':'badge-deep', 'Contrastive':'badge-contrast', 'Proposed':'badge-proposed' };
  el.innerHTML = MODELS.map(m => `
    <div class="model-card fade-up" data-model="${m.id}">
      <div class="model-type-badge ${typeClass[m.type]}">${m.type}</div>
      <div class="model-name">${m.name}</div>
      <div class="model-desc">${m.description}</div>
      ${m.arch ? `<div class="model-arch">${m.arch}</div>` : ''}
      <div class="model-params">
        ${m.hyperparams.map(p => `<span class="param-chip">${p.key}: ${p.value}</span>`).join('')}
      </div>
      <div class="model-auroc">
        <span class="auroc-value" style="color:${m.color}">${m.auroc.toFixed(4)}</span>
        <span class="auroc-label">AUROC</span>
        ${m.id === 'csse2' ? '<span class="best-badge">★ Best</span>' : ''}
      </div>
    </div>
  `).join('');
}

function buildPerfTable() {
  const el = document.getElementById('perf-table-body');
  if (!el) return;
  el.innerHTML = MODELS.map(m => {
    const isBest = m.id === 'csse2';
    return `
      <tr class="${isBest ? 'best-row' : ''}">
        <td>
          <span style="display:inline-flex;align-items:center;gap:10px;">
            <span style="width:12px;height:12px;border-radius:50%;background:${m.color};flex-shrink:0"></span>
            <span class="perf-model-name">${m.name}</span>
          </span>
          ${isBest ? '<span class="best-badge">★ Proposed</span>' : ''}
        </td>
        <td>
          <div class="metric-bar-wrap">
            <div class="metric-bar"><div class="metric-bar-fill" data-width="${m.auroc*100}" style="width:0%"></div></div>
            <strong style="color:${m.color}">${m.auroc.toFixed(4)}</strong>
          </div>
        </td>
        <td>
          <div class="metric-bar-wrap">
            <div class="metric-bar"><div class="metric-bar-fill" data-width="${m.precision_k*100}" style="width:0%"></div></div>
            <strong style="color:${m.color}">${m.precision_k.toFixed(4)}</strong>
          </div>
        </td>
        <td>
          <div class="metric-bar-wrap">
            <div class="metric-bar"><div class="metric-bar-fill fpr" data-width="${(1-m.fpr)*100}" style="width:0%"></div></div>
            <strong style="color:${isBest?'#10b981':m.color}">${m.fpr.toFixed(4)}</strong>
          </div>
        </td>
      </tr>`;
  }).join('');
}

function buildSampleDataTable() {
  const el = document.getElementById('sample-data-body');
  if (!el) return;

  const labelClass = {
    'Normal':   'label-normal',
    'Exploit':  'label-exploit',
    'Recon':    'label-recon',
    'DoS':      'label-dos',
    'Fuzzer':   'label-fuzzer',
    'Backdoor': 'label-backdoor',
    'Shellcode':'label-shellcode',
  };

  el.innerHTML = SAMPLE_ROWS.map(r => `
    <tr>
      <td>${r.proto}</td>
      <td>${r.service}</td>
      <td>${r.state}</td>
      <td>${r.dur}</td>
      <td>${r.sbytes.toLocaleString()}</td>
      <td>${r.dbytes.toLocaleString()}</td>
      <td>${r.sttl}</td>
      <td>${r.dttl}</td>
      <td>${r.sloss}</td>
      <td>${r.sinpkt.toFixed(2)}</td>
      <td>${r.is_sm}</td>
      <td><span class="label-badge ${labelClass[r.label] || 'label-attack'}">${r.label}</span></td>
    </tr>
  `).join('');
}

// ── Animate metric bars ──────────────────────────────────────
function animateBars() {
  setTimeout(() => {
    document.querySelectorAll('.metric-bar-fill').forEach(el => {
      el.style.width = (el.dataset.width || 0) + '%';
    });
  }, 800);
}

// ── IntersectionObserver for fade-up ─────────────────────────
function initObserver() {
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('visible'); }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.fade-up').forEach(el => io.observe(el));
}

// ── Chart.js Charts ───────────────────────────────────────────
const CHART_OPTS = {
  font:   { family: "'Inter', sans-serif" },
  grid:   { color: 'rgba(255,255,255,0.07)' },
  tick:   { color: '#64748b', size: 11 },
  legend: { labels: { color: '#94a3b8', font: { size: 11, weight: '600' }, boxWidth: 12, padding: 16 } },
};

function initCharts() {
  Chart.defaults.color = '#94a3b8';
  Chart.defaults.font.family = "'Inter', sans-serif";

  buildROCChart();
  buildPRChart();
  buildBarChart();
  buildAttackDonut();
  buildScoreDistChart();
  buildHeroMiniChart();
}

// ROC Curve — 4 models + dashed diagonal (diagonal hidden from legend)
function buildROCChart() {
  const ctx = document.getElementById('rocChart');
  if (!ctx) return;
  const labels = ROC_CURVES.labels;
  // True straight diagonal: only define first and last y-values, span the gap
  const diag = labels.map((_, i) => i === 0 ? 0 : i === labels.length - 1 ? 1 : null);
  const legendFilter = { labels: { ...CHART_OPTS.legend.labels, filter: item => item.text !== '__diag__' } };
  new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [
        {
          label: `Isolation Forest (AUC = ${MODELS[0].auroc})`,
          data: ROC_CURVES.if,
          borderColor: '#3b82f6',
          backgroundColor: 'transparent',
          pointRadius: 0, tension: 0.35, borderWidth: 2,
        },
        {
          label: `Autoencoder (AUC = ${MODELS[1].auroc})`,
          data: ROC_CURVES.ae,
          borderColor: '#f97316',
          backgroundColor: 'transparent',
          pointRadius: 0, tension: 0.35, borderWidth: 2,
        },
        {
          label: `${MODELS[2].name} (AUC = ${MODELS[2].auroc})`,
          data: ROC_CURVES.csse1,
          borderColor: '#06b6d4',
          backgroundColor: 'transparent',
          pointRadius: 0, tension: 0.35, borderWidth: 2,
        },
        {
          label: `${MODELS[3].name} (AUC = ${MODELS[3].auroc})`,
          data: ROC_CURVES.csse2,
          borderColor: '#10b981',
          backgroundColor: 'rgba(16,185,129,0.06)',
          pointRadius: 0, tension: 0.35, borderWidth: 2.5, fill: true,
        },
        {
          label: '__diag__',
          data: diag,
          spanGaps: true,
          borderColor: 'rgba(180,180,180,0.45)',
          backgroundColor: 'transparent',
          pointRadius: 0, tension: 0, borderWidth: 1.5,
          borderDash: [6, 4],
        },
      ],
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: legendFilter,
        tooltip: {
          backgroundColor:'rgba(10,15,30,0.95)', borderColor:'rgba(255,255,255,0.1)',
          borderWidth:1, titleColor:'#f1f5f9', bodyColor:'#94a3b8', padding:12,
          filter: item => item.dataset.label !== '__diag__',
        },
      },
      scales: {
        x: { title:{ display:true, text:'False Positive Rate', color:'#64748b', font:{size:11} }, grid: CHART_OPTS.grid, ticks: CHART_OPTS.tick, min: 0, max: 1 },
        y: { title:{ display:true, text:'True Positive Rate', color:'#64748b', font:{size:11} }, grid: CHART_OPTS.grid, ticks: CHART_OPTS.tick, min: 0, max: 1 },
      },
      animation: { duration: 1200, easing:'easeInOutQuart' },
    },
  });
}

// Precision-Recall Curve — all 4 models
function buildPRChart() {
  const ctx = document.getElementById('prChart');
  if (!ctx) return;
  new Chart(ctx, {
    type: 'line',
    data: {
      labels: PR_CURVES.labels,
      datasets: [
        {
          label: `Isolation Forest (AUC = 0.603)`,
          data: PR_CURVES.if,
          borderColor: '#3b82f6',
          backgroundColor: 'transparent',
          pointRadius: 0, tension: 0.35, borderWidth: 2,
        },
        {
          label: `Autoencoder (AUC = 0.876)`,
          data: PR_CURVES.ae,
          borderColor: '#f97316',
          backgroundColor: 'transparent',
          pointRadius: 0, tension: 0.35, borderWidth: 2,
        },
        {
          label: `${MODELS[2].name} (AUC = 0.879)`,
          data: PR_CURVES.csse1,
          borderColor: '#06b6d4',
          backgroundColor: 'transparent',
          pointRadius: 0, tension: 0.35, borderWidth: 2,
        },
        {
          label: `${MODELS[3].name} (AUC = 0.884)`,
          data: PR_CURVES.csse2,
          borderColor: '#10b981',
          backgroundColor: 'rgba(16,185,129,0.06)',
          pointRadius: 0, tension: 0.35, borderWidth: 2.5, fill: true,
        },
      ],
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      interaction: { mode:'index', intersect:false },
      plugins: {
        legend: CHART_OPTS.legend,
        tooltip: { backgroundColor:'rgba(10,15,30,0.95)', borderColor:'rgba(255,255,255,0.1)', borderWidth:1, titleColor:'#f1f5f9', bodyColor:'#94a3b8', padding:12 },
      },
      scales: {
        x: { title:{ display:true, text:'Recall', color:'#64748b', font:{size:11} }, grid: CHART_OPTS.grid, ticks: CHART_OPTS.tick, min: 0, max: 1 },
        y: { title:{ display:true, text:'Precision', color:'#64748b', font:{size:11} }, grid: CHART_OPTS.grid, ticks: CHART_OPTS.tick, min: 0.2, max: 1.0 },
      },
      animation: { duration: 1200, easing:'easeInOutQuart' },
    },
  });
}

// Metric Comparison Bar Chart
function buildBarChart() {
  const ctx = document.getElementById('barChart');
  if (!ctx) return;
  new Chart(ctx, {
    type: 'bar',
    data: {
      labels: MODELS.map(m => m.label),
      datasets: [
        { label: 'AUROC',       data: MODELS.map(m => m.auroc),       backgroundColor: MODELS.map(m => m.color + 'cc'), borderColor: MODELS.map(m => m.color), borderWidth: 2, borderRadius: 6, borderSkipped: false },
        { label: 'Precision@K', data: MODELS.map(m => m.precision_k), backgroundColor: MODELS.map(m => m.color + '66'), borderColor: MODELS.map(m => m.color), borderWidth: 2, borderRadius: 6, borderSkipped: false, borderDash:[4,4] },
        { label: '1 - FPR',     data: MODELS.map(m => parseFloat((1 - m.fpr).toFixed(4))), backgroundColor: MODELS.map(m => m.color + '33'), borderColor: MODELS.map(m => m.color), borderWidth: 2, borderRadius: 6, borderSkipped: false },
      ],
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      interaction: { mode:'index', intersect:false },
      plugins: {
        legend: CHART_OPTS.legend,
        tooltip: { backgroundColor:'rgba(10,15,30,0.95)', borderColor:'rgba(255,255,255,0.1)', borderWidth:1, titleColor:'#f1f5f9', bodyColor:'#94a3b8', padding:12 },
      },
      scales: {
        x: { grid: { display:false }, ticks: CHART_OPTS.tick },
        y: { min: 0, max: 1.0, grid: CHART_OPTS.grid, ticks: CHART_OPTS.tick },
      },
      animation: { duration: 1400, easing:'easeInOutQuart' },
    },
  });
}

// Attack Distribution Donut
function buildAttackDonut() {
  const ctx = document.getElementById('attackDonut');
  if (!ctx) return;
  new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: ATTACK_DISTRIBUTION.map(d => d.category),
      datasets: [{
        data: ATTACK_DISTRIBUTION.map(d => d.count),
        backgroundColor: ATTACK_DISTRIBUTION.map(d => d.color + 'cc'),
        borderColor: ATTACK_DISTRIBUTION.map(d => d.color),
        borderWidth: 2,
        hoverOffset: 12,
      }],
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      cutout: '65%',
      plugins: {
        legend: { position:'right', labels:{ color:'#94a3b8', font:{size:11,weight:'600'}, boxWidth:12, padding:12 } },
        tooltip: { backgroundColor:'rgba(10,15,30,0.95)', borderColor:'rgba(255,255,255,0.1)', borderWidth:1, titleColor:'#f1f5f9', bodyColor:'#94a3b8', padding:12,
          callbacks: { label: ctx => ` ${ctx.label}: ${ctx.parsed.toLocaleString()} samples` } },
      },
      animation: { animateRotate: true, duration: 1200, easing:'easeInOutQuart' },
    },
  });
}

// Score Distribution — styled as overlapping histogram matching actual Python graph
// Blue = Normal (0), Red = Anomaly (1), overlapping bars with transparency
function buildScoreDistChart() {
  const ctx = document.getElementById('scoreDistChart');
  if (!ctx) return;
  new Chart(ctx, {
    type: 'bar',
    data: {
      labels: SCORE_DISTRIBUTION.bins.map(b => b.toFixed(2)),
      datasets: [
        {
          label: 'Normal (0)',
          data: SCORE_DISTRIBUTION.normal,
          backgroundColor: 'rgba(59,130,246,0.55)',
          borderColor: '#3b82f6',
          borderWidth: 1,
          borderRadius: 0,
          categoryPercentage: 1.0,
          barPercentage: 1.0,
        },
        {
          label: 'Anomaly (1)',
          data: SCORE_DISTRIBUTION.attack,
          backgroundColor: 'rgba(239,68,68,0.55)',
          borderColor: '#ef4444',
          borderWidth: 1,
          borderRadius: 0,
          categoryPercentage: 1.0,
          barPercentage: 1.0,
        },
      ],
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      interaction: { mode:'index', intersect:false },
      plugins: {
        legend: { labels: { color:'#94a3b8', font:{ size:11, weight:'600' }, boxWidth:12, padding:16 } },
        tooltip: { backgroundColor:'rgba(10,15,30,0.95)', borderColor:'rgba(255,255,255,0.1)', borderWidth:1, titleColor:'#f1f5f9', bodyColor:'#94a3b8', padding:12 },
      },
      scales: {
        x: {
          title: { display:true, text:'Anomaly Score (Distance from Centroid)', color:'#64748b', font:{size:11} },
          grid: CHART_OPTS.grid,
          ticks: { ...CHART_OPTS.tick, maxTicksLimit: 10 },
          offset: false,
          stacked: false,
        },
        y: {
          title: { display:true, text:'Density', color:'#64748b', font:{size:11} },
          grid: CHART_OPTS.grid,
          ticks: CHART_OPTS.tick,
        },
      },
      animation: { duration: 1200 },
    },
  });
}

// Hero mini ROC preview — all 4 curves, diagonal hidden from legend
function buildHeroMiniChart() {
  const ctx = document.getElementById('heroMiniChart');
  if (!ctx) return;
  // True straight diagonal — only 2 endpoints, span the gap
  const diag = ROC_CURVES.labels.map((_, i) => i === 0 ? 0 : i === ROC_CURVES.labels.length - 1 ? 1 : null);
  new Chart(ctx, {
    type: 'line',
    data: {
      labels: ROC_CURVES.labels,
      datasets: [
        { data: ROC_CURVES.csse2, borderColor:'#10b981', backgroundColor:'rgba(16,185,129,0.12)', pointRadius:0, tension:0.35, borderWidth:2.5, fill:true },
        { data: ROC_CURVES.csse1, borderColor:'#06b6d4', backgroundColor:'transparent', pointRadius:0, tension:0.35, borderWidth:1.8 },
        { data: ROC_CURVES.ae,    borderColor:'#f97316', backgroundColor:'transparent', pointRadius:0, tension:0.35, borderWidth:1.8 },
        { data: ROC_CURVES.if,    borderColor:'#3b82f6', backgroundColor:'transparent', pointRadius:0, tension:0.35, borderWidth:1.8 },
        { data: diag, spanGaps: true, borderColor:'rgba(180,180,180,0.3)', backgroundColor:'transparent', pointRadius:0, tension:0, borderWidth:1, borderDash:[5,4] },
      ],
    },
    options: {
      responsive:true, maintainAspectRatio:false,
      plugins: { legend:{display:false}, tooltip:{enabled:false} },
      scales: {
        x: { display:false, min:0, max:1 },
        y: { display:false, min:0, max:1 },
      },
      animation: { duration:1600, easing:'easeInOutQuart' },
    },
  });
}
