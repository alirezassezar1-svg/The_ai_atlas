import { escHtml } from '../i18n';
import { AtlasViewContext, renderVerificationBadge } from './viewContext';

export function renderTimelineView(ctx: AtlasViewContext, eraFilter: string): string {
  const { lang, timeline } = ctx;
  const eras = Array.from(new Set(timeline.map((e) => e.era)));
  const items = timeline
    .filter((e) => eraFilter === 'all' || e.era === eraFilter)
    .sort((a, b) => a.year - b.year);

  return `
    <div class="atlas-container atlas-surface-panel" style="margin-block:16px;">
      <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:flex-end; gap:12px; margin-bottom:22px;">
        <div>
          <div class="void-meta-line"><span class="mono-num">CHRONOLOGICAL EVOLUTION · 1763 – PRESENT</span></div>
          <h1 class="void-type-3d-sub" style="margin:4px 0 0;">
            ${lang === 'fa' ? 'خط زمانی تکامل هوش محاسباتی' : 'Scientific Timeline of Artificial Intelligence'}
          </h1>
        </div>
        <select id="timeline-filter-era" class="void-select" style="max-width:min(100%, 260px);">
          <option value="all">${lang === 'fa' ? 'همه دوران‌های تاریخی' : 'All Historical Eras'}</option>
          ${eras.map((er) => `<option value="${escHtml(er)}" ${eraFilter === er ? 'selected' : ''}>${escHtml(er)}</option>`).join('')}
        </select>
      </div>

      <div style="border-inline-start: 2px solid var(--void-border-strong); padding-inline-start: 22px; display:flex; flex-direction:column; gap:20px;">
        ${items
          .map(
            (ev) => `
          <article class="atlas-entry-row" style="border:1px solid var(--void-border); border-radius:var(--radius-md); position:relative;">
            <div class="void-meta-line" style="margin-bottom:6px;">
              <strong class="mono-num" style="font-size:1.05rem; color:var(--void-primary);">${ev.year}</strong>
              <span>·</span>
              <span>${escHtml(lang === 'fa' ? ev.era_fa : ev.era)}</span>
              <span>·</span>
              <span>${escHtml(ev.creators.join(', '))}</span>
            </div>
            <h2 style="margin:0 0 6px; font-size:1.15rem;">${escHtml(lang === 'fa' ? ev.name_fa : ev.name_en)}</h2>
            <p style="margin:0 0 10px; color:var(--void-muted);">${escHtml(lang === 'fa' ? ev.description_fa : ev.description_en)}</p>
            <div style="display:flex; flex-wrap:wrap; gap:8px; align-items:center;">
              ${ev.sources.map((s) => `<a class="void-btn" href="${escHtml(s.url)}" target="_blank" rel="noopener noreferrer">${escHtml(s.title)}</a>`).join('')}
              ${ev.related_ids
                .filter((id) => id.startsWith('mod-'))
                .map((id) => `<button type="button" class="void-btn void-btn-primary" data-open-dossier="${escHtml(id)}">${lang === 'fa' ? 'مشاهده مدل' : 'Inspect Model'}</button>`)
                .join('')}
            </div>
          </article>`,
          )
          .join('')}
      </div>
    </div>
  `;
}

export function renderGapsView(ctx: AtlasViewContext): string {
  const { lang, gaps } = ctx;
  return `
    <div class="atlas-container atlas-surface-panel" style="margin-block:16px;">
      <div class="void-meta-line" style="margin-bottom:6px;">
        <span class="mono-num">EVIDENCE-GROUNDED FRONTIER HYPOTHESES · ${gaps.length} OPEN GAPS</span>
      </div>
      <h1 class="void-type-3d-sub" style="margin:4px 0 10px;">
        ${lang === 'fa' ? 'کاوشگر شکاف‌های پژوهشی و فرضیه‌های آینده' : 'Research Gap & Hypothesis Explorer'}
      </h1>
      <p style="color:var(--void-muted); max-width:74ch; margin:0 0 24px;">
        ${lang === 'fa'
          ? 'تمامی شکاف‌های پژوهشی با استناد به ادبیات موجود، تعریف متغیرهای مستقل و وابسته، روش آزمایش و تهدیدهای اعتبار تدوین شده‌اند.'
          : 'Every research gap follows a 10-field empirical experimental protocol grounded in published literature and explicit validity threats.'}
      </p>

      <div style="display:flex; flex-direction:column; gap:20px;">
        ${gaps
          .map(
            (g) => `
          <article class="void-glass-plane" style="padding:20px;">
            <div class="void-meta-line" style="margin-bottom:6px;">
              <span class="mono-num" style="color:var(--void-primary);">${escHtml(g.domain_axis)}</span>
              <span>·</span>
              ${renderVerificationBadge(g.verification_status, lang)}
            </div>
            <h2 style="margin:0 0 8px;">${escHtml(lang === 'fa' ? g.name_fa : g.name_en)}</h2>
            <p style="margin:0 0 14px; color:var(--void-secondary);">${escHtml(lang === 'fa' ? g.description_fa : g.description_en)}</p>
            <div class="void-grid-2" style="font-size:0.9rem;">
              <div>
                <p><strong>${lang === 'fa' ? '۱. مسئله:' : '1. Problem:'}</strong> ${escHtml(lang === 'fa' ? g.problem.fa : g.problem.en)}</p>
                <p><strong>${lang === 'fa' ? '۲. اهمیت:' : '2. Importance:'}</strong> ${escHtml(lang === 'fa' ? g.importance.fa : g.importance.en)}</p>
                <p><strong>${lang === 'fa' ? '۳. پژوهش‌های قبلی:' : '3. Prior Work:'}</strong> ${escHtml(lang === 'fa' ? g.prior_work.fa : g.prior_work.en)}</p>
                <p><strong>${lang === 'fa' ? '۴. شکاف احتمالی:' : '4. Probable Gap:'}</strong> ${escHtml(lang === 'fa' ? g.probable_gap.fa : g.probable_gap.en)}</p>
                <p><strong>${lang === 'fa' ? '۵. فرضیه علمی:' : '5. Hypothesis:'}</strong> ${escHtml(lang === 'fa' ? g.hypothesis.fa : g.hypothesis.en)}</p>
              </div>
              <div>
                <p><strong>${lang === 'fa' ? '۶. روش آزمایش:' : '6. Experimental Method:'}</strong> ${escHtml(lang === 'fa' ? g.experimental_method.fa : g.experimental_method.en)}</p>
                <p><strong>${lang === 'fa' ? '۷. متغیرهای مستقل:' : '7. Independent Variables:'}</strong> ${escHtml(lang === 'fa' ? g.independent_variables.fa : g.independent_variables.en)}</p>
                <p><strong>${lang === 'fa' ? '۸. متغیرهای وابسته:' : '8. Dependent Variables:'}</strong> ${escHtml(lang === 'fa' ? g.dependent_variables.fa : g.dependent_variables.en)}</p>
                <p><strong>${lang === 'fa' ? '۹. معیارهای ارزیابی:' : '9. Evaluation Metrics:'}</strong> ${escHtml(lang === 'fa' ? g.evaluation_metrics.fa : g.evaluation_metrics.en)}</p>
                <p><strong>${lang === 'fa' ? '۱۰. تهدیدهای اعتبار:' : '10. Validity Threats:'}</strong> ${escHtml(lang === 'fa' ? g.validity_threats.fa : g.validity_threats.en)}</p>
              </div>
            </div>
            <div class="void-meta-line" style="margin-top:8px;">
              <span><strong>${lang === 'fa' ? 'تکیه‌گاه مستند:' : 'Evidence Basis:'}</strong> ${escHtml(lang === 'fa' ? g.evidence_note.fa : g.evidence_note.en)}</span>
              ${g.sources.map((s) => `<a href="${escHtml(s.url)}" target="_blank" rel="noopener noreferrer">${escHtml(s.title)}</a>`).join(' ')}
            </div>
          </article>`,
          )
          .join('')}
      </div>
    </div>
  `;
}

export function renderGlossaryView(ctx: AtlasViewContext, query: string): string {
  const { lang, glossary } = ctx;
  const q = query.trim().toLowerCase();
  const filtered = glossary.filter((g) => {
    if (!q) return true;
    return `${g.name_en} ${g.name_fa} ${g.description_en} ${g.description_fa} ${g.symbol ?? ''}`.toLowerCase().includes(q);
  });

  return `
    <div class="atlas-container atlas-surface-panel" style="margin-block:16px;">
      <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:flex-end; gap:12px; margin-bottom:20px;">
        <div>
          <div class="void-meta-line"><span class="mono-num">BILINGUAL SCIENTIFIC GLOSSARY · ${glossary.length} TERMS</span></div>
          <h1 class="void-type-3d-sub" style="margin:4px 0 0;">
            ${lang === 'fa' ? 'واژه‌نامه علمی دوزبانه' : 'Scientific Glossary'}
          </h1>
        </div>
        <input type="search" id="glossary-filter-query" class="void-input" style="max-width:min(100%, 280px);" value="${escHtml(query)}"
          placeholder="${lang === 'fa' ? 'جست‌وجوی اصطلاح یا نماد...' : 'Search term or symbol...'}" />
      </div>

      <div class="void-grid-2">
        ${filtered
          .map(
            (g) => `
          <article class="atlas-entry-row" style="border:1px solid var(--void-border); border-radius:var(--radius-md);">
            <div class="void-meta-line" style="margin-bottom:4px;">
              ${g.symbol ? `<span class="mono-num" style="color:var(--void-primary); font-weight:700;">${escHtml(g.symbol)}</span>` : ''}
              <span>·</span>
              <span>${escHtml(lang === 'fa' ? g.domain.fa : g.domain.en)}</span>
            </div>
            <h3 style="margin:0 0 6px;">${escHtml(lang === 'fa' ? g.name_fa : g.name_en)}</h3>
            <p style="margin:0 0 8px; color:var(--void-muted);">${escHtml(lang === 'fa' ? g.description_fa : g.description_en)}</p>
            ${g.equations.length ? `<div class="math-block">${escHtml(g.equations[0])}</div>` : ''}
          </article>`,
          )
          .join('')}
      </div>
    </div>
  `;
}
