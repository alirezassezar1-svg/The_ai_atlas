import { escHtml } from '../i18n';
import { AtlasViewContext, renderVerificationBadge } from './viewContext';

export function renderResearchersView(
  ctx: AtlasViewContext,
  query: string,
  focusedResearcherId?: string,
): string {
  const { lang, researchers, models } = ctx;
  const q = query.trim().toLowerCase();
  const filtered = researchers.filter((r) => {
    if (!q) return true;
    return `${r.name_en} ${r.name_fa} ${r.affiliations.join(' ')} ${r.specialty.en} ${r.specialty.fa}`.toLowerCase().includes(q);
  });

  return `
    <div class="atlas-container atlas-surface-panel" style="margin-block:16px;">
      <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:flex-end; gap:12px; margin-bottom:20px;">
        <div>
          <div class="void-meta-line"><span class="mono-num">VERIFIED RESEARCHER ATLAS · ORCID & OPENALEX DISAMBIGUATED</span></div>
          <h1 class="void-type-3d-sub" style="margin:4px 0 0;">
            ${lang === 'fa' ? 'اطلس پژوهشگران و بنیان‌گذاران' : 'Verified Researcher Atlas'}
          </h1>
        </div>
        <input type="search" id="researchers-filter-query" class="void-input" style="max-width:min(100%, 290px);" value="${escHtml(query)}"
          placeholder="${lang === 'fa' ? 'جست‌وجوی نام، دانشگاه یا تخصص...' : 'Search researcher, affiliation, specialty...'}" />
      </div>

      <div class="void-grid-2">
        ${filtered
          .map((r) => {
            const isHighlighted = r.id === focusedResearcherId;
            const linkedModels = models.filter((m) => m.researchers.includes(r.id));
            return `
              <article class="atlas-entry-row" style="border:1px solid ${isHighlighted ? 'var(--void-primary)' : 'var(--void-border)'}; border-radius:var(--radius-md);">
                <div class="void-meta-line" style="margin-bottom:6px;">
                  ${renderVerificationBadge(r.verification_status, lang)}
                  <span>·</span>
                  <span class="mono-num">${r.verified_affiliation ? (lang === 'fa' ? 'وابستگی سازمانی تأییدشده' : 'Affiliation Verified') : (lang === 'fa' ? 'نیازمند بررسی' : 'Pending Affiliation')}</span>
                </div>
                <h2 style="margin:0 0 4px;">${escHtml(lang === 'fa' ? r.name_fa : r.name_en)}</h2>
                <div style="font-size:0.9rem; color:var(--void-primary); margin-bottom:8px;">
                  ${escHtml(lang === 'fa' ? r.specialty.fa : r.specialty.en)} · ${escHtml(r.affiliations.join(' / '))}
                </div>
                <p style="margin:0 0 10px; font-size:0.9rem; color:var(--void-text);">
                  ${escHtml(lang === 'fa' ? r.description_fa : r.description_en)}
                </p>
                <p style="margin:0 0 10px; font-size:0.82rem; color:var(--void-muted);">
                  <strong>${lang === 'fa' ? 'یادداشت ابهام‌زدایی هویتی:' : 'Disambiguation Note:'}</strong>
                  ${escHtml(lang === 'fa' ? r.disambiguation_note.fa : r.disambiguation_note.en)}
                </p>

                <div style="font-size:0.84rem; margin-bottom:10px;">
                  <strong>${lang === 'fa' ? 'مسیر تاریخی پژوهش:' : 'Research History:'}</strong>
                  <ul style="margin:4px 0 0; padding-inline-start:18px;">
                    ${r.research_history.map((h) => `<li><span class="mono-num">${escHtml(h.year)}</span> — ${escHtml(lang === 'fa' ? h.milestone.fa : h.milestone.en)}</li>`).join('')}
                  </ul>
                </div>

                <!-- EXTERNAL IDENTIFIER PROFILES -->
                <div style="display:flex; flex-wrap:wrap; gap:8px; margin-bottom:10px;">
                  ${r.external_profiles.orcid ? `<a class="void-btn" href="${escHtml(r.external_profiles.orcid)}" target="_blank" rel="noopener noreferrer">ORCID</a>` : ''}
                  ${r.external_profiles.openalex ? `<a class="void-btn" href="${escHtml(r.external_profiles.openalex)}" target="_blank" rel="noopener noreferrer">OpenAlex</a>` : ''}
                  ${r.external_profiles.semantic_scholar ? `<a class="void-btn" href="${escHtml(r.external_profiles.semantic_scholar)}" target="_blank" rel="noopener noreferrer">Semantic Scholar</a>` : ''}
                  ${r.external_profiles.dblp ? `<a class="void-btn" href="${escHtml(r.external_profiles.dblp)}" target="_blank" rel="noopener noreferrer">DBLP</a>` : ''}
                  ${r.external_profiles.google_scholar ? `<a class="void-btn" href="${escHtml(r.external_profiles.google_scholar)}" target="_blank" rel="noopener noreferrer">Google Scholar</a>` : ''}
                </div>

                ${linkedModels.length
                  ? `<div style="display:flex; flex-wrap:wrap; gap:6px;">
                      ${linkedModels.map((m) => `<button type="button" class="void-btn void-btn-primary" data-open-dossier="${escHtml(m.id)}">${escHtml(m.acronym)}</button>`).join('')}
                    </div>`
                  : ''}
              </article>`;
          })
          .join('')}
      </div>
    </div>
  `;
}
