import { runAlgorithmSimulation } from '../../data/labSimulators';
import { AlgorithmRecord } from '../../types/atlas';
import { escHtml } from '../i18n';
import { renderLabSimulationSvg } from '../svgCharts';
import { AtlasViewContext } from './viewContext';

const ALG_CATEGORIES: { id: string; en: string; fa: string }[] = [
  { id: 'all', en: 'All 33 Algorithms', fa: 'همه ۳۳ الگوریتم' },
  { id: 'optimization', en: 'Optimization', fa: 'بهینه‌سازی' },
  { id: 'neural', en: 'Neural & Attention', fa: 'عصبی و توجه' },
  { id: 'search', en: 'Search & Planning', fa: 'جست‌وجو و برنامه‌ریزی' },
  { id: 'clustering', en: 'Clustering', fa: 'خوشه‌بندی' },
  { id: 'dimensionality', en: 'Dimensionality Reduction', fa: 'کاهش بعد' },
  { id: 'ensemble', en: 'Trees & Ensembles', fa: 'درخت و تجمیع' },
  { id: 'evolutionary', en: 'Evolutionary', fa: 'تکاملی' },
  { id: 'probabilistic', en: 'Probabilistic & Filtering', fa: 'احتمالاتی و فیلتر' },
  { id: 'retrieval', en: 'Retrieval & Ranking', fa: 'بازیابی و رتبه‌بندی' },
  { id: 'compression', en: 'Quantization & Pruning', fa: 'فشرده‌سازی و هرس' },
];

export function renderSingleAlgorithmPanel(
  alg: AlgorithmRecord,
  params: Record<string, number>,
  lang: 'en' | 'fa',
  slotPrefix: string,
): string {
  const sim = runAlgorithmSimulation(alg.id, params);
  return `
    <div class="void-glass-plane" style="padding:18px;">
      <div class="void-meta-line" style="margin-bottom:6px;">
        <span class="mono-num" style="color:var(--void-primary);">${escHtml(alg.category.toUpperCase())}</span>
        <span>·</span>
        <span class="mono-num">Time: ${escHtml(alg.time_complexity)}</span>
        <span>·</span>
        <span class="mono-num">Space: ${escHtml(alg.space_complexity)}</span>
      </div>
      <h2 style="margin:0 0 8px;">${escHtml(lang === 'fa' ? alg.name_fa : alg.name_en)}</h2>
      <p style="margin:0 0 14px; color:var(--void-muted);">${escHtml(lang === 'fa' ? alg.description_fa : alg.description_en)}</p>

      <!-- LIVE PARAMETER SLIDERS -->
      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(min(100%, 170px), 1fr)); gap:12px; margin-bottom:16px; padding:12px; border:1px solid var(--void-border); border-radius:var(--radius-sm);">
        ${alg.parameters
          .map((p) => {
            const val = params[p.key] ?? p.defaultValue;
            return `
              <div>
                <div style="display:flex; justify-content:space-between; font-size:0.8rem; margin-bottom:4px;">
                  <span>${escHtml(lang === 'fa' ? p.label_fa : p.label_en)}</span>
                  <strong class="mono-num" data-param-readout="${escHtml(slotPrefix)}-${escHtml(p.key)}">${val}</strong>
                </div>
                <input
                  type="range"
                  class="void-range"
                  min="${p.min}"
                  max="${p.max}"
                  step="${p.step}"
                  value="${val}"
                  data-alg-param="${escHtml(p.key)}"
                  data-alg-id="${escHtml(alg.id)}"
                  data-slot="${escHtml(slotPrefix)}"
                />
              </div>`;
          })
          .join('')}
      </div>

      <!-- LIVE SIMULATION OUTPUT -->
      <div id="lab-sim-output-${escHtml(slotPrefix)}" style="border:1px solid var(--void-border); border-radius:var(--radius-md); padding:14px; background:var(--void-surface-subtle); margin-bottom:14px;">
        <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:baseline; gap:8px; margin-bottom:8px;">
          <strong style="color:var(--void-primary);">${escHtml(lang === 'fa' ? sim.title_fa : sim.title_en)}</strong>
          <span style="font-size:0.84rem; color:var(--void-muted);">${escHtml(lang === 'fa' ? sim.summary_fa : sim.summary_en)}</span>
        </div>
        <div style="display:flex; flex-wrap:wrap; gap:14px; margin-bottom:10px;">
          ${sim.metrics
            .map(
              (m) => `<div class="mono-num" style="font-size:0.82rem;"><span style="color:var(--void-muted);">${escHtml(m.label)}:</span> <strong style="color:var(--void-text);">${escHtml(m.value)}</strong></div>`,
            )
            .join('')}
        </div>
        ${renderLabSimulationSvg(sim)}
      </div>

      <!-- FORMULA, PSEUDOCODE & STEP TRACE -->
      <div class="void-grid-2" style="gap:14px;">
        <div>
          <strong style="font-size:0.84rem; color:var(--void-primary);">${lang === 'fa' ? 'فرمول ریاضی:' : 'Mathematical Formulation:'}</strong>
          <div class="math-block" style="margin-top:6px;">${escHtml(alg.math_formula)}</div>
          <strong style="display:block; margin-top:12px; font-size:0.84rem; color:var(--void-primary);">${lang === 'fa' ? 'گام‌های اجرایی:' : 'Execution Steps:'}</strong>
          <ol style="margin:6px 0 0; padding-inline-start:20px; font-size:0.88rem;">
            ${(lang === 'fa' ? alg.steps_fa : alg.steps_en).map((st) => `<li>${escHtml(st)}</li>`).join('')}
          </ol>
        </div>
        <div>
          <strong style="font-size:0.84rem; color:var(--void-primary);">${lang === 'fa' ? 'شبه‌کد و ردپای اجرا:' : 'Pseudocode & Trace:'}</strong>
          <pre class="math-block" style="margin-top:6px; white-space:pre-wrap;">${escHtml(alg.pseudocode)}</pre>
          <div class="mono-num" style="margin-top:8px; font-size:0.78rem; color:var(--void-muted);">
            ${sim.trace.map((line) => `<div>› ${escHtml(line)}</div>`).join('')}
          </div>
        </div>
      </div>
    </div>
  `;
}

export function renderAlgorithmsLabView(
  ctx: AtlasViewContext,
  categoryFilter: string,
  algQuery: string,
): string {
  const { lang, algorithms, selectedAlgorithmId, compareAlgorithmId, algorithmCompareMode, algorithmParams } = ctx;
  const q = algQuery.trim().toLowerCase();
  const filtered = algorithms.filter((a) => {
    if (categoryFilter !== 'all' && a.category !== categoryFilter) return false;
    if (q) {
      const hay = `${a.name_en} ${a.name_fa} ${a.description_en} ${a.description_fa}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const primaryAlg = algorithms.find((a) => a.id === selectedAlgorithmId) ?? algorithms[0];
  const secondaryAlg = algorithms.find((a) => a.id === compareAlgorithmId) ?? algorithms[1] ?? algorithms[0];

  const getParams = (alg: AlgorithmRecord): Record<string, number> => {
    const defaults: Record<string, number> = {};
    alg.parameters.forEach((p) => {
      defaults[p.key] = p.defaultValue;
    });
    return { ...defaults, ...(algorithmParams[alg.id] ?? {}) };
  };

  return `
    <div class="atlas-container atlas-surface-panel" style="margin-block:16px;">
      <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:flex-end; gap:12px; margin-bottom:18px;">
        <div>
          <div class="void-meta-line"><span class="mono-num">INTERACTIVE ALGORITHM & MODEL LABORATORY · ${algorithms.length} ALGORITHMS</span></div>
          <h1 class="void-type-3d-sub" style="margin:4px 0 0;">
            ${lang === 'fa' ? 'آزمایشگاه زنده الگوریتم‌ها و مدل‌ها' : 'Algorithm & Model Laboratory'}
          </h1>
        </div>
        <button type="button" class="void-btn ${algorithmCompareMode ? 'void-btn-primary' : ''}" id="toggle-alg-compare">
          ${algorithmCompareMode
            ? (lang === 'fa' ? '✓ حالت مقایسه دو الگوریتم فعال' : '✓ Dual-Algorithm Comparison Active')
            : (lang === 'fa' ? 'مقایسه هم‌زمان دو الگوریتم' : 'Compare Two Algorithms Side-by-Side')}
        </button>
      </div>

      <!-- FILTER & SELECTOR -->
      <div class="void-filter-bar" style="margin-bottom:16px;">
        <input type="search" id="alg-filter-query" class="void-input" value="${escHtml(algQuery)}"
          placeholder="${lang === 'fa' ? 'جست‌وجوی الگوریتم...' : 'Search algorithm...'}" />
        <select id="alg-filter-cat" class="void-select">
          ${ALG_CATEGORIES.map((c) => `<option value="${c.id}" ${categoryFilter === c.id ? 'selected' : ''}>${escHtml(lang === 'fa' ? c.fa : c.en)}</option>`).join('')}
        </select>
        ${algorithmCompareMode
          ? `<select id="alg-compare-select" class="void-select">
              ${algorithms.map((a) => `<option value="${escHtml(a.id)}" ${a.id === secondaryAlg.id ? 'selected' : ''}>vs: ${escHtml(lang === 'fa' ? a.name_fa : a.name_en)}</option>`).join('')}
            </select>`
          : ''}
      </div>

      <div class="void-split-console">
        <aside class="alg-list-aside">
          ${filtered
            .map(
              (a) => `
            <button type="button" class="void-btn ${a.id === primaryAlg.id ? 'void-btn-primary' : ''}"
              style="width:100%; justify-content:space-between; margin-bottom:4px; text-align:start;"
              data-select-alg="${escHtml(a.id)}">
              <span style="overflow:hidden; text-overflow:ellipsis;">${escHtml(lang === 'fa' ? a.name_fa : a.name_en)}</span>
              <span class="mono-num" style="font-size:0.72rem; opacity:0.8;">${escHtml(a.category)}</span>
            </button>`,
            )
            .join('')}
        </aside>

        <div style="display:flex; flex-direction:column; gap:18px;">
          ${renderSingleAlgorithmPanel(primaryAlg, getParams(primaryAlg), lang, 'primary')}
          ${algorithmCompareMode ? renderSingleAlgorithmPanel(secondaryAlg, getParams(secondaryAlg), lang, 'secondary') : ''}
        </div>
      </div>
    </div>
  `;
}
