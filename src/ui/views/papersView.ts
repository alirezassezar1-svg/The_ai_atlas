import { PaperRecord } from '../../types/atlas';
import { escHtml } from '../i18n';
import { AtlasViewContext, renderVerificationBadge } from './viewContext';

export interface PapersUiState {
  localQuery: string;
  filterMode: 'all' | 'foundational' | 'review' | 'open_access';
  sortBy: 'year' | 'citations';
  apiQuery: string;
  apiSource: 'openalex' | 'crossref';
  apiLoading: boolean;
  apiError: string;
  apiResults: PaperRecord[];
}

export function renderPapersView(ctx: AtlasViewContext, ps: PapersUiState): string {
  const { lang, papers } = ctx;
  const q = ps.localQuery.trim().toLowerCase();

  const localFiltered = papers
    .filter((p) => {
      if (ps.filterMode === 'foundational' && !p.is_foundational) return false;
      if (ps.filterMode === 'review' && !p.is_review) return false;
      if (ps.filterMode === 'open_access' && !p.full_text_available) return false;
      if (q) {
        const hay = `${p.name_en} ${p.name_fa} ${p.authors.join(' ')} ${p.doi ?? ''} ${p.arxiv_id ?? ''} ${p.venue}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    })
    .sort((a, b) => (ps.sortBy === 'citations' ? b.citation_count - a.citation_count : b.year - a.year));

  const renderPaperRow = (p: PaperRecord, isRemote: boolean) => {
    const alreadySaved = papers.some((x) => x.id === p.id || (p.doi && x.doi === p.doi));
    return `
      <article class="atlas-entry-row" style="border:1px solid var(--void-border); border-radius:var(--radius-md);">
        <div class="void-meta-line" style="margin-bottom:6px;">
          <span class="mono-num" style="color:var(--void-primary); font-weight:600;">${p.year || 'N/A'}</span>
          <span>·</span>
          <span>${escHtml(p.venue)}</span>
          <span>·</span>
          <span class="mono-num">${lang === 'fa' ? 'استناد:' : 'Citations:'} ${p.citation_count.toLocaleString()}</span>
          ${p.is_foundational ? `<span>· <strong style="color:var(--void-primary);">${lang === 'fa' ? 'بنیادی' : 'Foundational'}</strong></span>` : ''}
          ${p.is_review ? `<span>· <strong style="color:var(--void-secondary);">${lang === 'fa' ? 'مقاله مروری' : 'Review'}</strong></span>` : ''}
          <span>·</span>
          ${renderVerificationBadge(p.verification_status, lang)}
        </div>
        <h3 style="margin:0 0 6px;">${escHtml(lang === 'fa' ? p.name_fa : p.name_en)}</h3>
        <div style="font-size:0.86rem; color:var(--void-secondary); margin-bottom:8px;">
          ${escHtml(p.authors.join(', ') || 'Authors metadata unavailable')}
        </div>
        <p style="margin:0 0 10px; font-size:0.9rem; color:var(--void-muted);">
          ${escHtml(lang === 'fa' ? p.abstract_fa : p.abstract_en)}
        </p>
        <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:10px;">
          <div class="void-meta-line">
            ${p.doi ? `<span class="mono-num">DOI: ${escHtml(p.doi)}</span>` : ''}
            ${p.arxiv_id ? `<span class="mono-num">arXiv: ${escHtml(p.arxiv_id)}</span>` : ''}
            <span>${p.full_text_available ? (lang === 'fa' ? '◆ متن کامل دسترسی‌پذیر' : '◆ Open-Access Full Text') : (lang === 'fa' ? '◇ فقط متادیتا / لینک ناشر' : '◇ Metadata / Publisher Link Only')}</span>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            ${p.full_text_url ? `<a class="void-btn" href="${escHtml(p.full_text_url)}" target="_blank" rel="noopener noreferrer">${lang === 'fa' ? 'مشاهده منبع اصلی' : 'Open Source Record'}</a>` : ''}
            ${isRemote && !alreadySaved ? `<button type="button" class="void-btn void-btn-primary" data-save-remote-paper="${escHtml(p.id)}">+ ${lang === 'fa' ? 'افزودن به کتابخانه اطلس' : 'Save to Atlas'}</button>` : ''}
            ${isRemote && alreadySaved ? `<span class="mono-num status-verified" style="font-size:0.8rem;">✓ ${lang === 'fa' ? 'در اطلس ثبت شد' : 'Saved'}</span>` : ''}
          </div>
        </div>
      </article>
    `;
  };

  return `
    <div class="atlas-container atlas-surface-panel" style="margin-block:16px;">
      <div class="void-meta-line" style="margin-bottom:6px;">
        <span class="mono-num">SCIENTIFIC LITERATURE EXPLORER · OPENALEX & CROSSREF LIVE API</span>
      </div>
      <h1 class="void-type-3d-sub" style="margin:4px 0 16px;">
        ${lang === 'fa' ? 'کاوشگر مقالات علمی و پایگاه‌های DOI' : 'Scientific Papers & Citation Explorer'}
      </h1>

      <!-- LIVE OPENALEX / CROSSREF SEARCH PANEL -->
      <section class="void-glass-plane" style="padding:18px; margin-bottom:24px;">
        <h2 style="margin:0 0 8px; font-size:1.08rem; color:var(--void-primary);">
          ${lang === 'fa' ? 'جست‌وجوی زنده در پایگاه رسمی OpenAlex و Crossref (با DOI یا عنوان)' : 'Live Scientific Query via OpenAlex & Crossref APIs (Keyword or Exact DOI)'}
        </h2>
        <form id="live-papers-api-form" style="display:flex; flex-wrap:wrap; gap:10px; align-items:center;">
          <input type="text" id="live-papers-query" class="void-input" style="flex:1 1 min(100%, 240px);" value="${escHtml(ps.apiQuery)}"
            placeholder="${lang === 'fa' ? 'مثلاً: State Space Models یا 10.1038/s41586-021-03819-2' : 'e.g. "Mixture of Experts" or DOI 10.1038/s41586-021-03819-2'}" />
          <select id="live-papers-source" class="void-select" style="flex:1 1 150px; max-width:min(100%, 200px);">
            <option value="openalex" ${ps.apiSource === 'openalex' ? 'selected' : ''}>OpenAlex API</option>
            <option value="crossref" ${ps.apiSource === 'crossref' ? 'selected' : ''}>Crossref DOI API</option>
          </select>
          <button type="submit" class="void-btn void-btn-primary" ${ps.apiLoading ? 'disabled' : ''}>
            ${ps.apiLoading ? (lang === 'fa' ? 'در حال دریافت...' : 'Querying...') : (lang === 'fa' ? 'دریافت مقالات معتبر' : 'Query Live API')}
          </button>
        </form>
        ${ps.apiError ? `<p class="status-disputed" style="margin:10px 0 0; font-size:0.86rem;">${escHtml(ps.apiError)}</p>` : ''}
        ${ps.apiResults.length
          ? `<div style="margin-top:16px; display:flex; flex-direction:column; gap:12px;">
              <div class="void-meta-line"><strong>${ps.apiResults.length} ${lang === 'fa' ? 'رکورد دریافت‌شده (بدون جعل متادیتا):' : 'live records retrieved (strict zero-fabrication metadata):'}</strong></div>
              ${ps.apiResults.map((p) => renderPaperRow(p, true)).join('')}
            </div>`
          : ''}
      </section>

      <!-- CURATED CORPUS FILTERS -->
      <div class="void-filter-bar" style="margin-bottom:16px;">
        <input type="search" id="papers-local-query" class="void-input" value="${escHtml(ps.localQuery)}"
          placeholder="${lang === 'fa' ? 'جست‌وجو در مقالات اطلس...' : 'Filter indexed papers...'}" />
        <select id="papers-filter-mode" class="void-select">
          <option value="all" ${ps.filterMode === 'all' ? 'selected' : ''}>${lang === 'fa' ? 'همه مقالات' : 'All Indexed Papers'}</option>
          <option value="foundational" ${ps.filterMode === 'foundational' ? 'selected' : ''}>${lang === 'fa' ? 'مقالات بنیادی' : 'Foundational Only'}</option>
          <option value="review" ${ps.filterMode === 'review' ? 'selected' : ''}>${lang === 'fa' ? 'مقالات مروری' : 'Reviews & Surveys'}</option>
          <option value="open_access" ${ps.filterMode === 'open_access' ? 'selected' : ''}>${lang === 'fa' ? 'دسترسی باز' : 'Open Access'}</option>
        </select>
        <select id="papers-sort-by" class="void-select">
          <option value="citations" ${ps.sortBy === 'citations' ? 'selected' : ''}>${lang === 'fa' ? 'مرتب‌سازی: بیشترین استناد' : 'Sort: Citation Count'}</option>
          <option value="year" ${ps.sortBy === 'year' ? 'selected' : ''}>${lang === 'fa' ? 'مرتب‌سازی: جدیدترین سال' : 'Sort: Publication Year'}</option>
        </select>
      </div>

      <div style="display:flex; flex-direction:column; gap:12px;">
        ${localFiltered.map((p) => renderPaperRow(p, false)).join('')}
      </div>
    </div>
  `;
}
