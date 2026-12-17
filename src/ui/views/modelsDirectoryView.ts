import { escHtml } from '../i18n';
import { AtlasViewContext, renderVerificationBadge } from './viewContext';

export function renderModelsListView(
  ctx: AtlasViewContext,
  filterState: { familyId: string; status: string; query: string },
): string {
  const { lang, models, families } = ctx;
  const q = filterState.query.trim().toLowerCase();
  const filtered = models.filter((m) => {
    if (filterState.familyId !== 'all' && m.family_id !== filterState.familyId) return false;
    if (filterState.status !== 'all' && m.verification_status !== filterState.status) return false;
    if (q) {
      const hay = `${m.name_en} ${m.name_fa} ${m.acronym} ${m.description_en} ${m.description_fa}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  return `
    <div class="atlas-container atlas-surface-panel" style="margin-block:16px;">
      <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:flex-end; gap:16px; margin-bottom:20px;">
        <div>
          <div class="void-meta-line"><span>ENCYCLOPEDIA INDEX · ${models.length} MODELS</span></div>
          <h1 class="void-type-3d-sub" style="margin:4px 0 0;">
            ${lang === 'fa' ? 'اطلس جامع مدل‌های هوش مصنوعی' : 'Model Atlas Directory'}
          </h1>
        </div>
        <button type="button" class="void-btn void-btn-primary" id="toggle-add-model-form">
          + ${lang === 'fa' ? 'ثبت مدل علمی جدید' : 'Register New Model'}
        </button>
      </div>

      <!-- REGISTER NEW MODEL FORM (collapsible) -->
      <form id="add-model-form" class="void-glass-plane" style="display:none; padding:18px; margin-bottom:22px;">
        <h3 style="margin:0 0 12px; color:var(--void-primary);">
          ${lang === 'fa' ? 'افزودن مدل ساختاریافته به اطلس (ذخیره در IndexedDB)' : 'Register Structured Model Record (Persisted in IndexedDB)'}
        </h3>
        <div class="void-grid-2" style="gap:12px;">
          <div>
            <label style="font-size:0.8rem;color:var(--void-muted)">English Name *</label>
            <input class="void-input" name="name_en" required placeholder="e.g. Kolmogorov-Arnold Network" />
          </div>
          <div>
            <label style="font-size:0.8rem;color:var(--void-muted)">نام فارسی *</label>
            <input class="void-input" name="name_fa" required placeholder="مثلاً شبکه کولموگروف-آرنولد" />
          </div>
          <div>
            <label style="font-size:0.8rem;color:var(--void-muted)">Acronym & Year</label>
            <div style="display:flex; gap:8px;">
              <input class="void-input" name="acronym" placeholder="KAN" />
              <input class="void-input" name="year" type="number" value="2024" style="max-width:110px;" />
            </div>
          </div>
          <div>
            <label style="font-size:0.8rem;color:var(--void-muted)">Model Family</label>
            <select class="void-select" name="family_id">
              ${families.map((f) => `<option value="${escHtml(f.id)}">${escHtml(lang === 'fa' ? f.name_fa : f.name_en)}</option>`).join('')}
            </select>
          </div>
          <div>
            <label style="font-size:0.8rem;color:var(--void-muted)">Scientific Definition (EN) *</label>
            <textarea class="void-textarea" name="description_en" rows="2" required></textarea>
          </div>
          <div>
            <label style="font-size:0.8rem;color:var(--void-muted)">تعریف علمی (فارسی) *</label>
            <textarea class="void-textarea" name="description_fa" rows="2" required></textarea>
          </div>
          <div>
            <label style="font-size:0.8rem;color:var(--void-muted)">Core Equation / LaTeX</label>
            <input class="void-input" name="equation" placeholder="f(x) = sum Phi_q(sum phi_q,p(x_p))" />
          </div>
          <div>
            <label style="font-size:0.8rem;color:var(--void-muted)">Primary Source URL (https://...)</label>
            <input class="void-input" name="source_url" type="url" value="https://arxiv.org/" />
          </div>
        </div>
        <div style="margin-top:14px; display:flex; gap:10px;">
          <button type="submit" class="void-btn void-btn-primary">${lang === 'fa' ? 'ذخیره در اطلس' : 'Save Model Record'}</button>
          <button type="button" class="void-btn" id="cancel-add-model-form">${lang === 'fa' ? 'انصراف' : 'Cancel'}</button>
        </div>
      </form>

      <!-- FILTERS -->
      <div class="void-filter-bar" style="margin-bottom:18px;">
        <input type="search" id="models-filter-query" class="void-input" value="${escHtml(filterState.query)}"
          placeholder="${lang === 'fa' ? 'فیلتر نام یا مخفف...' : 'Filter by name or acronym...'}" />
        <select id="models-filter-family" class="void-select">
          <option value="all">${lang === 'fa' ? 'همه خانواده‌های مدل' : 'All Model Families'}</option>
          ${families
            .filter((f) => models.some((m) => m.family_id === f.id))
            .map(
              (f) => `<option value="${escHtml(f.id)}" ${filterState.familyId === f.id ? 'selected' : ''}>${escHtml(lang === 'fa' ? f.name_fa : f.name_en)}</option>`,
            )
            .join('')}
        </select>
        <select id="models-filter-status" class="void-select">
          <option value="all">${lang === 'fa' ? 'همه وضعیت‌های راستی‌آزمایی' : 'All Verification Statuses'}</option>
          <option value="Verified" ${filterState.status === 'Verified' ? 'selected' : ''}>Verified</option>
          <option value="Partially Verified" ${filterState.status === 'Partially Verified' ? 'selected' : ''}>Partially Verified</option>
          <option value="Unverified" ${filterState.status === 'Unverified' ? 'selected' : ''}>Unverified</option>
        </select>
      </div>

      <div class="void-chrome-bar" style="margin-bottom:8px;"></div>

      ${filtered.length === 0
        ? `<p style="color:var(--void-muted); padding:24px 0;">${lang === 'fa' ? 'مدلی با این فیلتر یافت نشد.' : 'No models match the active filters.'}</p>`
        : filtered
            .map((m) => {
              const fam = families.find((f) => f.id === m.family_id);
              const inCompare = ctx.compareModelIds.includes(m.id);
              return `
                <article class="atlas-entry-row" style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:flex-start; gap:16px;">
                  <div class="void-flex-main">
                    <div class="void-meta-line" style="margin-bottom:6px;">
                      <span class="mono-num" style="color:var(--void-primary); font-weight:600;">${escHtml(m.acronym)}</span>
                      <span>·</span>
                      <span class="mono-num">${m.first_publication_year}</span>
                      <span>·</span>
                      <span>${escHtml(fam ? (lang === 'fa' ? fam.name_fa : fam.name_en) : m.family_id)}</span>
                      <span>·</span>
                      ${renderVerificationBadge(m.verification_status, lang)}
                    </div>
                    <h2 style="margin:0 0 6px; font-size:1.22rem;">
                      ${escHtml(lang === 'fa' ? m.name_fa : m.name_en)}
                    </h2>
                    <p style="margin:0 0 10px; font-size:0.94rem; color:var(--void-muted); max-width:76ch;">
                      ${escHtml(lang === 'fa' ? m.description_fa : m.description_en)}
                    </p>
                    <div class="void-meta-line">
                      <span>${lang === 'fa' ? 'الگوریتم‌ها:' : 'Algorithms:'} ${escHtml(m.sections.algorithms_detail.core.slice(0, 2).join(', '))}</span>
                    </div>
                  </div>
                  <div style="display:flex; flex-wrap:wrap; gap:8px;">
                    <button type="button" class="void-btn void-btn-primary" data-open-dossier="${escHtml(m.id)}">
                      ${lang === 'fa' ? 'پرونده کامل (A–L)' : 'Open Dossier (A–L)'}
                    </button>
                    <button type="button" class="void-btn" data-toggle-compare="${escHtml(m.id)}">
                      ${inCompare ? (lang === 'fa' ? '✓ در مقایسه' : '✓ In Comparison') : (lang === 'fa' ? '+ مقایسه' : '+ Compare')}
                    </button>
                  </div>
                </article>`;
            })
            .join('')}
    </div>
  `;
}
