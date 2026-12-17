import { CONSTRUCTION_STEPS } from '../../data/studioAndIssues';
import { escHtml } from '../i18n';
import { AtlasViewContext } from './viewContext';

export function renderConstructionStudioView(
  ctx: AtlasViewContext,
  issueStageFilter: string,
  issueQuery: string,
): string {
  const { lang, issues } = ctx;
  const stages = Array.from(new Set(issues.map((i) => i.common_stage)));
  const q = issueQuery.trim().toLowerCase();
  const filteredIssues = issues.filter((i) => {
    if (issueStageFilter !== 'all' && i.common_stage !== issueStageFilter) return false;
    if (q) {
      const hay = `${i.name_en} ${i.name_fa} ${i.description_en} ${i.description_fa} ${i.common_stage}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  return `
    <div class="atlas-container atlas-surface-panel" style="margin-block:16px;">
      <div class="void-meta-line" style="margin-bottom:6px;">
        <span class="mono-num">16-STAGE ENGINEERING WORKFLOW · ${issues.length} FAILURE MODES</span>
      </div>
      <h1 class="void-type-3d-sub" style="margin:4px 0 10px;">
        ${lang === 'fa' ? 'استودیوی ساخت مدل و مهندسی خطاها' : 'Model Construction Studio & Failure Modes'}
      </h1>
      <p style="color:var(--void-secondary); max-width:74ch; margin:0 0 24px;">
        ${lang === 'fa'
          ? 'راهنمای ۱۶مرحله‌ای علمی و عملی برای طراحی، آموزش، ارزیابی، ایمنی و استقرار مدل‌های هوش مصنوعی به‌همراه دانشنامه ۲۲ خطای رایج مهندسی.'
          : 'A 16-step scientific and systems engineering guide paired with a 22-item diagnostic knowledge base of real ML failure modes.'}
      </p>

      <!-- 16 STEPS -->
      <h2 style="margin:0 0 14px; color:var(--void-primary);">
        ${lang === 'fa' ? 'فرآیند ۱۶مرحله‌ای ساخت مدل' : '16-Stage Construction Pipeline'}
      </h2>
      <div class="void-grid-auto" style="margin-bottom:32px;">
        ${CONSTRUCTION_STEPS.map((st) => {
          const linkedIssue = issues.find((i) => i.id === st.common_issue_id);
          return `
            <article class="atlas-entry-row" style="border:1px solid var(--void-border); border-radius:var(--radius-md);">
              <div class="void-meta-line" style="margin-bottom:4px;">
                <span class="mono-num" style="color:var(--void-primary); font-weight:700;">STAGE ${String(st.stepNumber).padStart(2, '0')}</span>
              </div>
              <h3 style="margin:0 0 6px; font-size:1.05rem;">${escHtml(lang === 'fa' ? st.title.fa : st.title.en)}</h3>
              <p style="margin:0 0 10px; font-size:0.88rem; color:var(--void-text);">${escHtml(lang === 'fa' ? st.objective.fa : st.objective.en)}</p>
              <div style="font-size:0.82rem; color:var(--void-muted); display:flex; flex-direction:column; gap:4px;">
                <div><strong>${lang === 'fa' ? 'خطای رایج:' : 'Common Risk:'}</strong> ${escHtml(linkedIssue ? (lang === 'fa' ? linkedIssue.name_fa : linkedIssue.name_en) : st.common_issue_id)}</div>
                <div><strong>${lang === 'fa' ? 'تشخیص:' : 'Diagnosis:'}</strong> ${escHtml(lang === 'fa' ? st.diagnosis.fa : st.diagnosis.en)}</div>
                <div><strong>${lang === 'fa' ? 'راه‌حل:' : 'Remediation:'}</strong> ${escHtml(lang === 'fa' ? st.remediation.fa : st.remediation.en)}</div>
                <div class="mono-num"><strong>Tools:</strong> ${escHtml(st.tools.join(', '))}</div>
              </div>
            </article>`;
        }).join('')}
      </div>

      <hr class="void-dashed-rule" style="margin-bottom:26px;" />

      <!-- 22 ENGINEERING FAILURE MODES -->
      <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:flex-end; gap:12px; margin-bottom:14px;">
        <h2 style="margin:0; color:var(--void-primary);">
          ${lang === 'fa' ? 'دانشنامه ۲۲ خطای مهندسی مدل‌ها' : '22 Engineering Failure Modes Knowledge Base'}
        </h2>
        <div style="display:flex; gap:10px; flex-wrap:wrap; width:min(100%, 480px);">
          <input type="search" id="issues-filter-query" class="void-input" style="flex:1 1 min(100%, 200px);" value="${escHtml(issueQuery)}"
            placeholder="${lang === 'fa' ? 'جست‌وجوی خطا...' : 'Search failure mode...'}" />
          <select id="issues-filter-stage" class="void-select" style="flex:1 1 min(100%, 180px);">
            <option value="all">${lang === 'fa' ? 'همه مراحل' : 'All Pipeline Stages'}</option>
            ${stages.map((s) => `<option value="${escHtml(s)}" ${issueStageFilter === s ? 'selected' : ''}>${escHtml(s)}</option>`).join('')}
          </select>
        </div>
      </div>

      <div class="void-grid-2">
        ${filteredIssues
          .map(
            (iss) => `
          <article class="atlas-entry-row" style="border:1px solid var(--void-border); border-radius:var(--radius-md);">
            <div class="void-meta-line" style="margin-bottom:4px;">
              <span class="mono-num" style="color:var(--void-primary);">${escHtml(iss.common_stage.toUpperCase())}</span>
              <span>·</span>
              <span class="mono-num">${escHtml(iss.id)}</span>
            </div>
            <h3 style="margin:0 0 6px;">${escHtml(lang === 'fa' ? iss.name_fa : iss.name_en)}</h3>
            <p style="margin:0 0 10px; font-size:0.9rem; color:var(--void-muted);">${escHtml(lang === 'fa' ? iss.description_fa : iss.description_en)}</p>
            <div style="font-size:0.84rem; display:flex; flex-direction:column; gap:4px;">
              <div><strong>${lang === 'fa' ? 'علت احتمالی:' : 'Cause:'}</strong> ${escHtml(lang === 'fa' ? iss.probable_causes[0].fa : iss.probable_causes[0].en)}</div>
              <div><strong>${lang === 'fa' ? 'روش تشخیص:' : 'Diagnosis:'}</strong> ${escHtml(lang === 'fa' ? iss.diagnosis_methods[0].fa : iss.diagnosis_methods[0].en)}</div>
              <div><strong>${lang === 'fa' ? 'راه‌حل:' : 'Remediation:'}</strong> ${escHtml(lang === 'fa' ? iss.remediation[0].fa : iss.remediation[0].en)}</div>
              <div><strong>${lang === 'fa' ? 'اثر هزینه:' : 'Cost Impact:'}</strong> ${escHtml(lang === 'fa' ? iss.cost_impact.fa : iss.cost_impact.en)}</div>
            </div>
          </article>`,
          )
          .join('')}
      </div>
    </div>
  `;
}
