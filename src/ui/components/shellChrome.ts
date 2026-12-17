import { INITIAL_ALGORITHMS } from '../../data/algorithms';
import { INITIAL_RESEARCHERS } from '../../data/researchers';
import { INITIAL_ENGINEERING_ISSUES } from '../../data/studioAndIssues';
import {
  INITIAL_GLOSSARY,
  INITIAL_RESEARCH_GAPS,
  INITIAL_TIMELINE,
} from '../../data/timelineGapsGlossary';
import { getSearchSuggestions, searchAtlas } from '../../services/searchEngine';
import {
  FamilyRecord,
  GlossaryTermRecord,
  Language,
  ModelRecord,
  PaperRecord,
  RouteId,
  ThemeMode,
} from '../../types/atlas';
import { escHtml, NAV_ITEMS, t, UI_STRINGS } from '../i18n';

export interface ChromeRenderOptions {
  route: RouteId;
  lang: Language;
  theme: ThemeMode;
  spatialMode: boolean;
  drawerOpen: boolean;
  searchOpen: boolean;
  searchQuery: string;
  searchType: string;
  activeGlossaryId: string | null;
  models: ModelRecord[];
  families: FamilyRecord[];
  papers: PaperRecord[];
}

const DRAWER_GROUPS: {
  titleEn: string;
  titleFa: string;
  routes: RouteId[];
}[] = [
  {
    titleEn: 'Core Atlas',
    titleFa: 'دانشنامه پایه',
    routes: ['home', 'models', 'families', 'algorithms', 'graph'],
  },
  {
    titleEn: 'Domain Portals & Labs',
    titleFa: 'درگاه‌های تخصصی و آزمایشگاه',
    routes: ['temporal', 'causal', 'memory', 'cognitive', 'lab', 'studio', 'comparison'],
  },
  {
    titleEn: 'Literature & Knowledge Engine',
    titleFa: 'پژوهش، ادبیات علمی و داده',
    routes: ['researchers', 'papers', 'timeline', 'gaps', 'glossary', 'acquisition', 'about'],
  },
];

export function renderTopbar(opts: ChromeRenderOptions): string {
  const { lang, route, spatialMode, theme } = opts;
  const primaryNav = NAV_ITEMS.filter((i) => i.primary);
  const isSpatialHome = spatialMode && route === 'home';

  return `
    <header class="atlas-topbar">
      <button type="button" class="atlas-brand" data-nav="home">
        <svg class="atlas-brand-mark" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(28 12 12)" />
          <circle cx="12" cy="12" r="2.2" fill="currentColor" />
        </svg>
        <span class="atlas-brand-text">${escHtml(t(UI_STRINGS.brand, lang))}</span>
      </button>

      <nav class="atlas-nav-links" aria-label="Primary Navigation">
        ${primaryNav
          .map(
            (item) => `
          <button type="button" class="atlas-nav-link ${route === item.id ? 'active' : ''}" data-nav="${item.id}">
            ${escHtml(lang === 'fa' ? item.fa : item.en)}
          </button>`,
          )
          .join('')}
      </nav>

      <div class="atlas-topbar-actions">
        <button type="button" class="void-btn" id="open-search-modal" title="Search (/)" aria-label="Search">
          ⌕ <span class="mono-num hide-compact">/</span>
        </button>
        <button type="button" class="void-btn ${isSpatialHome ? 'void-btn-primary' : ''}"
          data-toggle-spatial="${!isSpatialHome}">
          ${isSpatialHome ? (lang === 'fa' ? 'دانشنامه' : '2D Atlas') : '3D XR'}
        </button>
        <button type="button" class="void-btn" id="toggle-lang-btn" aria-label="Switch Language">
          ${lang === 'en' ? 'فارسی' : 'EN'}
        </button>
        <button type="button" class="void-btn" id="toggle-theme-btn" aria-label="Switch Theme">
          ${theme === 'dark' ? '☀' : '☾'}
        </button>
        <button type="button" class="void-btn" id="open-atlas-drawer" aria-label="${escHtml(t(UI_STRINGS.menuBtn, lang))}">
          ☰ <span class="hide-compact">${escHtml(t(UI_STRINGS.menuBtn, lang))}</span>
        </button>
      </div>
    </header>
  `;
}

export function renderNavigationDrawer(opts: ChromeRenderOptions): string {
  if (!opts.drawerOpen) return '';
  const { lang, route } = opts;
  const navMap = new Map(NAV_ITEMS.map((item) => [item.id, item]));

  return `
    <div class="atlas-drawer-backdrop" id="atlas-drawer-backdrop">
      <nav class="atlas-drawer" aria-label="Full Atlas Navigation">
        <div class="atlas-drawer-header">
          <strong style="color:var(--void-primary); font-size:1.05rem;">${escHtml(t(UI_STRINGS.menuBtn, lang))}</strong>
          <button type="button" class="void-btn" id="close-atlas-drawer" aria-label="Close menu">✕</button>
        </div>

        ${DRAWER_GROUPS.map(
          (grp) => `
          <div class="atlas-drawer-group">
            <div class="atlas-drawer-group-title">${escHtml(lang === 'fa' ? grp.titleFa : grp.titleEn)}</div>
            ${grp.routes
              .map((id) => {
                const item = navMap.get(id);
                if (!item) return '';
                const label = lang === 'fa' ? item.fa : item.en;
                const active = route === item.id;
                return `
                  <button type="button" class="atlas-drawer-item ${active ? 'active' : ''}" data-nav="${item.id}">
                    <span>${escHtml(label)}</span>
                    <span class="mono-num" style="font-size:0.74rem; color:var(--void-muted);">${active ? '◆' : '→'}</span>
                  </button>`;
              })
              .join('')}
          </div>`,
        ).join('')}
      </nav>
    </div>
  `;
}

export function renderSearchModal(opts: ChromeRenderOptions): string {
  if (!opts.searchOpen) return '';
  const { lang, searchQuery, searchType, models, families, papers } = opts;

  const corpus = {
    models,
    families,
    algorithms: INITIAL_ALGORITHMS,
    researchers: INITIAL_RESEARCHERS,
    papers,
    issues: INITIAL_ENGINEERING_ISSUES,
    timeline: INITIAL_TIMELINE,
    gaps: INITIAL_RESEARCH_GAPS,
    glossary: INITIAL_GLOSSARY,
  };
  const hits = searchAtlas(corpus, searchQuery, lang, searchType);
  const suggestions = getSearchSuggestions(corpus, searchQuery, lang);

  return `
    <div class="search-modal-backdrop" id="search-modal-backdrop" role="dialog" aria-modal="true" aria-label="Global Atlas Search">
      <div class="search-modal">
        <div style="padding:12px 14px; border-bottom:1px solid var(--void-border); display:flex; flex-wrap:wrap; gap:8px; align-items:center;">
          <input type="search" id="global-search-input" class="void-input" style="flex:1 1 min(100%, 240px);" value="${escHtml(searchQuery)}"
            placeholder="${escHtml(t(UI_STRINGS.searchPlaceholder, lang))}" autofocus />
          <select id="global-search-type" class="void-select" style="flex:1 1 130px; max-width:100%;">
            <option value="all" ${searchType === 'all' ? 'selected' : ''}>${lang === 'fa' ? 'همه' : 'All'}</option>
            <option value="model" ${searchType === 'model' ? 'selected' : ''}>Models</option>
            <option value="family" ${searchType === 'family' ? 'selected' : ''}>Families</option>
            <option value="algorithm" ${searchType === 'algorithm' ? 'selected' : ''}>Algorithms</option>
            <option value="researcher" ${searchType === 'researcher' ? 'selected' : ''}>Researchers</option>
            <option value="paper" ${searchType === 'paper' ? 'selected' : ''}>Papers</option>
            <option value="engineering_issue" ${searchType === 'engineering_issue' ? 'selected' : ''}>Failure Modes</option>
          </select>
          <button type="button" class="void-btn" id="close-search-modal">Esc</button>
        </div>

        ${suggestions.length
          ? `<div style="padding:8px 14px; border-bottom:1px solid var(--void-border); display:flex; flex-wrap:wrap; gap:6px;">
              ${suggestions.map((s) => `<button type="button" class="void-btn" style="min-height:28px; padding:3px 10px; font-size:0.78rem;" data-search-suggest="${escHtml(s)}">${escHtml(s)}</button>`).join('')}
            </div>`
          : ''}

        <div style="overflow-y:auto; padding:10px 14px; display:flex; flex-direction:column; gap:6px;">
          ${hits
            .slice(0, 24)
            .map(
              (h) => `
            <button type="button" class="atlas-entry-row" style="text-align:start; background:none; border:1px solid var(--void-border); border-radius:var(--radius-sm); cursor:pointer; width:100%;"
              data-search-hit-type="${escHtml(h.recordType)}" data-search-hit-id="${escHtml(h.id)}">
              <div class="void-meta-line">
                <span class="mono-num" style="color:var(--void-primary); text-transform:uppercase;">${escHtml(h.recordType)}</span>
                ${h.year ? `<span class="mono-num">· ${h.year}</span>` : ''}
              </div>
              <strong style="color:var(--void-text); font-size:0.98rem;">${escHtml(h.title)}</strong>
              <div style="font-size:0.82rem; color:var(--void-muted);">${escHtml(h.subtitle)}</div>
            </button>`,
            )
            .join('')}
          ${hits.length === 0 ? `<p style="color:var(--void-muted); padding:18px;">${lang === 'fa' ? 'نتیجه‌ای یافت نشد.' : 'No matching records found.'}</p>` : ''}
        </div>
      </div>
    </div>
  `;
}

export function renderGlossaryModal(opts: ChromeRenderOptions): string {
  if (!opts.activeGlossaryId) return '';
  const term: GlossaryTermRecord | undefined = INITIAL_GLOSSARY.find((g) => g.id === opts.activeGlossaryId);
  if (!term) return '';

  return `
    <div class="search-modal-backdrop" id="glossary-modal-backdrop" role="dialog" aria-modal="true">
      <div class="search-modal" style="max-width:min(100%, 520px); padding:clamp(14px, 3vw, 22px);">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
          <span class="mono-num" style="color:var(--void-primary);">${escHtml(term.symbol ?? 'GLOSSARY')}</span>
          <button type="button" class="void-btn" id="close-glossary-modal">✕</button>
        </div>
        <h2 style="margin:0 0 8px;">${escHtml(opts.lang === 'fa' ? term.name_fa : term.name_en)}</h2>
        <p style="margin:0 0 12px;">${escHtml(opts.lang === 'fa' ? term.description_fa : term.description_en)}</p>
        ${term.equations.length ? `<div class="math-block" style="margin-bottom:12px;">${escHtml(term.equations[0])}</div>` : ''}
        <button type="button" class="void-btn void-btn-primary" data-nav="glossary">
          ${opts.lang === 'fa' ? 'مشاهده واژه‌نامه کامل' : 'Open Full Glossary'}
        </button>
      </div>
    </div>
  `;
}
