import { RouteId } from '../../types/atlas';
import { escHtml, t, UI_STRINGS } from '../i18n';
import { AtlasViewContext, renderVerificationBadge } from './viewContext';

export function renderHomeView(ctx: AtlasViewContext, spatialMode: boolean): string {
  const { lang, models, families, algorithms, papers, researchers } = ctx;

  if (spatialMode) {
    return `
      <div class="atlas-container" style="min-height: calc(100dvh - var(--nav-height)); display:flex; flex-direction:column; justify-content:space-between; gap:12px; pointer-events:none;">
        <div class="spatial-hud-interactive" style="max-width:min(100%, 620px); padding:clamp(12px, 2.4vw, 20px); background:var(--void-surface-elevated); border:1px solid var(--void-border); border-radius:var(--radius-md);">
          <div class="void-meta-line" style="margin-bottom:6px">
            <span>THE AI ATLAS · 3D SPATIAL OBSERVATORY</span>
            <span class="mono-num">· ${models.length} ${lang === 'fa' ? 'مدل شاخص' : 'Core Models'} · ${families.length} ${lang === 'fa' ? 'خانواده' : 'Families'}</span>
          </div>
          <h1 class="void-type-3d-sub" style="margin:0 0 8px;">${escHtml(t(UI_STRINGS.brand, lang))}</h1>
          <p style="margin:0; font-size:0.9rem; color:var(--void-muted);">
            ${lang === 'fa'
              ? 'روی گره‌های کیهانی سه‌بعدی در مرکز صفحه کلیک یا لمس کنید، یا کارت فضایی شناور را جابه‌جا کنید.'
              : 'Select or drag any 3D constellation node or the floating XR Spatial Card directly in WebXR or desktop preview.'}
          </p>
        </div>

        <div class="spatial-hud-interactive" style="display:flex; flex-wrap:wrap; gap:10px; align-items:center; justify-content:space-between; padding:12px 18px; background:var(--void-surface-elevated); border:1px solid var(--void-border); border-radius:var(--radius-md);">
          <div style="display:flex; flex-wrap:wrap; gap:8px;">
            ${models
              .slice(0, 6)
              .map(
                (m) => `
              <button type="button" class="void-btn ${m.id === ctx.selectedModelId ? 'void-btn-primary' : ''}" data-spatial-focus="${m.id}">
                ${escHtml(m.acronym)}
              </button>`,
              )
              .join('')}
          </div>
          <div style="display:flex; flex-wrap:wrap; gap:8px;">
            <button type="button" class="void-btn void-btn-primary" data-nav="models" data-model-id="${escHtml(ctx.selectedModelId)}">
              ${lang === 'fa' ? 'باز کردن پرونده کامل مدل' : 'Open Full Dossier'}
            </button>
            <button type="button" class="void-btn" data-toggle-spatial="false">
              ${escHtml(t(UI_STRINGS.spatialModeOff, lang))}
            </button>
          </div>
        </div>
      </div>
    `;
  }

  const portals: { route: RouteId; en: string; fa: string; descEn: string; descFa: string }[] = [
    {
      route: 'models',
      en: 'Encyclopedic Model Atlas',
      fa: 'اطلس جامع مدل‌ها',
      descEn: '12-section scientific dossiers with architecture DAGs, equations, & failure modes',
      descFa: 'پرونده‌های ۱۲بخشی علمی همراه با گراف معماری، معادلات و خطاهای مهندسی',
    },
    {
      route: 'families',
      en: '70+ Model Families Taxonomy',
      fa: 'رده‌بندی ۷۰+ خانواده علمی',
      descEn: 'Hierarchical parent-child lineage across statistical, neural, causal, & physical AI',
      descFa: 'تبارشناسی سلسله‌مراتبی در هوش مصنوعی آماری، عصبی، علّی و فیزیک‌محور',
    },
    {
      route: 'lab',
      en: 'Interactive Algorithm Lab',
      fa: 'آزمایشگاه زنده الگوریتم‌ها',
      descEn: 'Run 33 algorithms in-browser with real parameter sliders and convergence plots',
      descFa: 'اجرای زنده ۳۳ الگوریتم در مرورگر همراه با اسلایدر پارامترها و نمودار همگرایی',
    },
    {
      route: 'graph',
      en: 'Multi-Layer Knowledge Graph',
      fa: 'گراف دانش چندلایه',
      descEn: 'Force-directed & hierarchical traversal across models, papers, & researchers',
      descFa: 'کاوش گراف نیرو-محور و سلسله‌مراتبی میان مدل‌ها، مقالات و پژوهشگران',
    },
    {
      route: 'temporal',
      en: 'Temporal & State-Space Portal',
      fa: 'درگاه مدل‌های زمانی و فضای حالت',
      descEn: 'Kalman filters, SSMs, Mamba, RNNs, and continuous-time dynamics',
      descFa: 'فیلتر کالمن، مدل‌های فضای حالت، مامبا و پویایی زمان پیوسته',
    },
    {
      route: 'causal',
      en: 'Causal & Cognitive Portals',
      fa: 'درگاه مدل‌های علّی و شناختی',
      descEn: 'Pearl SCMs, do-calculus, ACT-R, and associative memory architectures',
      descFa: 'مدل‌های علّی پرل، حسابان مداخله، ACT-R و معماری‌های حافظه',
    },
  ];

  return `
    <div class="atlas-container atlas-surface-panel" style="margin-block: 16px;">
      <!-- HERO SECTION -->
      <section style="padding-block: clamp(16px, 3vw, 36px);">
        <div class="void-meta-line" style="margin-bottom: 14px;">
          <span class="mono-num">THE AI ATLAS · v1.0</span>
          <span>·</span>
          <span class="mono-num">${families.length} ${lang === 'fa' ? 'خانواده' : 'Families'}</span>
          <span>·</span>
          <span class="mono-num">${algorithms.length} ${lang === 'fa' ? 'الگوریتم' : 'Algorithms'}</span>
          <span>·</span>
          <span class="mono-num">${papers.length} ${lang === 'fa' ? 'مقاله مستند' : 'Curated Papers'}</span>
          <span>·</span>
          <span class="mono-num">${researchers.length} ${lang === 'fa' ? 'پژوهشگر احراز‌شده' : 'Researchers'}</span>
        </div>

        <h1 class="void-type-3d" style="margin: 0 0 18px;">
          ${escHtml(t(UI_STRINGS.brand, lang))}
        </h1>
        <p style="font-size: clamp(1.05rem, 1.5vw, 1.32rem); color: var(--void-secondary); max-width: 68ch; margin: 0 0 14px;">
          ${escHtml(t(UI_STRINGS.subtitle, lang))}
        </p>
        <p class="mono-num" style="font-size: 0.82rem; letter-spacing: 0.04em; color: var(--void-muted); max-width: 78ch; margin: 0 0 26px;">
          ${escHtml(t(UI_STRINGS.corePrinciple, lang))}
        </p>

        <!-- INLINE HERO SEARCH & ACTIONS -->
        <div style="display:flex; flex-wrap:wrap; gap:10px; align-items:center; max-width: min(100%, 820px); margin-bottom: 24px;">
          <div style="flex:1 1 min(100%, 260px); min-width:0; position:relative;">
            <input
              type="search"
              id="hero-quick-search"
              class="void-input"
              placeholder="${escHtml(t(UI_STRINGS.searchPlaceholder, lang))}"
              aria-label="${escHtml(t(UI_STRINGS.searchBtn, lang))}"
            />
          </div>
          <button type="button" class="void-btn void-btn-primary" id="hero-search-trigger">
            ${escHtml(t(UI_STRINGS.searchBtn, lang))}
          </button>
          <button type="button" class="void-btn" data-toggle-spatial="true">
            ✦ ${escHtml(t(UI_STRINGS.spatialModeOn, lang))}
          </button>
        </div>

        <div class="void-chrome-bar"></div>
      </section>

      <!-- CORE PORTALS -->
      <section style="padding-block: 24px;">
        <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:10px; margin-bottom:14px;">
          <h2 style="margin:0; font-size:var(--text-h2); color:var(--void-text);">
            ${lang === 'fa' ? 'درگاه‌های تخصصی اطلس' : 'Scientific Atlas Portals'}
          </h2>
          <button type="button" class="void-btn" data-nav="comparison">
            ${lang === 'fa' ? 'مقایسه ۱۶محوره مدل‌ها' : '16-Axis Model Comparison'}
          </button>
        </div>

        <div class="void-grid-auto">
          ${portals
            .map(
              (p) => `
            <article class="atlas-entry-row" style="border:1px solid var(--void-border); border-radius:var(--radius-md); cursor:pointer;" data-nav="${p.route}">
              <h3 style="margin:0 0 8px; font-size:var(--text-h3); color:var(--void-primary);">
                ${escHtml(lang === 'fa' ? p.fa : p.en)}
              </h3>
              <p style="margin:0 0 12px; font-size:0.9rem; color:var(--void-text);">
                ${escHtml(lang === 'fa' ? p.descFa : p.descEn)}
              </p>
              <span class="mono-num" style="font-size:0.76rem; color:var(--void-muted);">
                ${lang === 'fa' ? 'ورود به درگاه ←' : 'Enter Portal ->'}
              </span>
            </article>`,
            )
            .join('')}
        </div>
      </section>

      <hr class="void-dashed-rule" />

      <!-- FEATURED MODELS INDEX -->
      <section style="padding-block: 28px;">
        <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:12px; margin-bottom:16px;">
          <h2 class="void-type-3d-sub" style="margin:0;">
            ${lang === 'fa' ? 'مدل‌های بنیادی و شاخص' : 'Featured Computational Models'}
          </h2>
          <button type="button" class="void-btn" data-nav="models">
            ${lang === 'fa' ? 'مشاهده همه مدل‌ها' : 'Browse All Models'}
          </button>
        </div>

        <div>
          ${models
            .map(
              (m) => `
            <div class="atlas-entry-row" style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:16px;">
              <div class="void-flex-main">
                <div class="void-meta-line" style="margin-bottom:4px;">
                  <strong class="mono-num" style="color:var(--void-primary);">${escHtml(m.acronym)}</strong>
                  <span>·</span>
                  <span class="mono-num">${m.first_publication_year}</span>
                  <span>·</span>
                  <span>${escHtml(lang === 'fa' ? m.research_domain.fa : m.research_domain.en)}</span>
                  <span>·</span>
                  ${renderVerificationBadge(m.verification_status, lang)}
                </div>
                <h3 style="margin:0 0 6px; font-size:1.15rem; color:var(--void-text);">
                  ${escHtml(lang === 'fa' ? m.name_fa : m.name_en)}
                </h3>
                <p style="margin:0; font-size:0.92rem; color:var(--void-muted); max-width:70ch;">
                  ${escHtml(lang === 'fa' ? m.description_fa : m.description_en)}
                </p>
              </div>
              <div style="display:flex; flex-wrap:wrap; gap:8px;">
                <button type="button" class="void-btn void-btn-primary" data-nav="models" data-model-id="${escHtml(m.id)}">
                  ${lang === 'fa' ? 'مطالعه پرونده ۱۲بخشی' : '12-Section Dossier'}
                </button>
                <button type="button" class="void-btn" data-spatial-focus="${escHtml(m.id)}">
                  ${lang === 'fa' ? 'نمایش در سه‌بعدی' : 'Focus in 3D'}
                </button>
              </div>
            </div>`,
            )
            .join('')}
        </div>
      </section>
    </div>
  `;
}

export function renderDomainPortalView(
  ctx: AtlasViewContext,
  domain: 'temporal' | 'causal' | 'memory' | 'cognitive',
): string {
  const { lang, models, families, algorithms } = ctx;
  const cfg: Record<
    typeof domain,
    {
      title: { en: string; fa: string };
      subtitle: { en: string; fa: string };
      familyIds: string[];
      modelIds: string[];
      algKeywords: RegExp;
    }
  > = {
    temporal: {
      title: { en: 'Temporal & Sequential Intelligence Portal', fa: 'درگاه مدل‌های زمانی، پویا و فضای حالت' },
      subtitle: {
        en: 'Kalman Filters, State Space Models (Mamba/HiPPO), Transformers, Continuous-Time Dynamics, & Time-Series Foundations.',
        fa: 'فیلترهای کالمن، مدل‌های فضای حالت (مامبا/HiPPO)، ترنسفورمرها و سامانه‌های دینامیکی زمان‌محور.',
      },
      familyIds: ['fam-temporal', 'fam-ssm', 'fam-rnn', 'fam-transformer', 'fam-predictive'],
      modelIds: ['mod-kalman', 'mod-mamba', 'mod-transformer', 'mod-ddpm'],
      algKeywords: /kalman|attention|beam|markov|monte/i,
    },
    causal: {
      title: { en: 'Causal Inference & Interventional AI Portal', fa: 'درگاه مدل‌های علّی و استنتاج مداخله‌ای' },
      subtitle: {
        en: 'Pearl Structural Causal Models (SCM), do-Calculus, Counterfactual Reasoning, & Identifiability.',
        fa: 'مدل‌های علّی ساختاری پرل (SCM)، حسابان مداخله، استدلال خلاف‌واقع و کشف گراف علّی.',
      },
      familyIds: ['fam-causal', 'fam-probabilistic', 'fam-bayesian', 'fam-world-models'],
      modelIds: ['mod-scm', 'mod-kalman', 'mod-pinn'],
      algKeywords: /bayes|em|mcmc|variational/i,
    },
    memory: {
      title: { en: 'Associative & Differentiable Memory Portal', fa: 'درگاه مدل‌های حافظه و یادآوری تداعی‌گر' },
      subtitle: {
        en: 'Modern Continuous Hopfield Networks, Energy Landscapes, KV-Caches, HiPPO Operators, & RAG Memory.',
        fa: 'شبکه‌های مدرن هاپفیلد، چشم‌اندازهای انرژی، حافظه KV، عملگرهای HiPPO و حافظه بازیابی.',
      },
      familyIds: ['fam-memory', 'fam-rag', 'fam-retrieval', 'fam-continual'],
      modelIds: ['mod-hopfield', 'mod-mamba', 'mod-transformer', 'mod-actr'],
      algKeywords: /hnsw|bm25|attention|hopfield|contrastive/i,
    },
    cognitive: {
      title: { en: 'Cognitive Architectures & Neuro-Symbolic Portal', fa: 'درگاه معماری‌های شناختی و عصبی-نمادین' },
      subtitle: {
        en: 'ACT-R, Declarative vs Procedural Buffers, Neuro-Symbolic Integration, & Human-Aligned Reasoning.',
        fa: 'معماری ACT-R، حافظه اخباری و رویه‌ای، هوش مصنوعی عصبی-نمادین و استدلال شناختی.',
      },
      familyIds: ['fam-cognitive', 'fam-symbolic', 'fam-neuro-symbolic', 'fam-neurotech', 'fam-autonomous-agents'],
      modelIds: ['mod-actr', 'mod-hopfield', 'mod-scm'],
      algKeywords: /a\*|astar|mcts|q-learn|ppo|beam/i,
    },
  };

  const info = cfg[domain];
  const domainModels = models.filter((m) => info.modelIds.includes(m.id) || info.familyIds.includes(m.family_id));
  const domainFamilies = families.filter((f) => info.familyIds.includes(f.id));
  const domainAlgs = algorithms.filter((a) => info.algKeywords.test(a.canonical_name));

  return `
    <div class="atlas-container atlas-surface-panel" style="margin-block:16px;">
      <div class="void-meta-line" style="margin-bottom:6px;">
        <span>SPECIALIZED DOMAIN PORTAL · ${domain.toUpperCase()}</span>
      </div>
      <h1 class="void-type-3d-sub" style="margin:0 0 10px;">${escHtml(t(info.title, lang))}</h1>
      <p style="color:var(--void-secondary); max-width:74ch; margin:0 0 22px;">${escHtml(t(info.subtitle, lang))}</p>
      <div class="void-chrome-bar" style="margin-bottom:22px;"></div>

      <h2 style="margin:0 0 12px; color:var(--void-primary);">${lang === 'fa' ? 'مدل‌های محوری این حوزه' : 'Core Domain Models'}</h2>
      <div class="void-grid-auto" style="margin-bottom:26px;">
        ${domainModels
          .map(
            (m) => `
          <article class="atlas-entry-row" style="border:1px solid var(--void-border); border-radius:var(--radius-md);">
            <div class="void-meta-line" style="margin-bottom:6px;">
              <strong class="mono-num" style="color:var(--void-primary);">${escHtml(m.acronym)}</strong>
              <span>·</span><span class="mono-num">${m.first_publication_year}</span>
              <span>·</span>${renderVerificationBadge(m.verification_status, lang)}
            </div>
            <h3 style="margin:0 0 8px;">${escHtml(lang === 'fa' ? m.name_fa : m.name_en)}</h3>
            <p style="margin:0 0 12px; font-size:0.9rem; color:var(--void-muted);">${escHtml(lang === 'fa' ? m.description_fa : m.description_en)}</p>
            <button type="button" class="void-btn void-btn-primary" data-open-dossier="${escHtml(m.id)}">
              ${lang === 'fa' ? 'پرونده علمی' : 'Open Dossier'}
            </button>
          </article>`,
          )
          .join('')}
      </div>

      <div class="void-grid-2">
        <div class="atlas-entry-row" style="border:1px solid var(--void-border); border-radius:var(--radius-md);">
          <h3 style="margin:0 0 10px; color:var(--void-primary);">${lang === 'fa' ? 'خانواده‌های مرتبط' : 'Related Families'}</h3>
          <ul>
            ${domainFamilies.map((f) => `<li><strong>${escHtml(lang === 'fa' ? f.name_fa : f.name_en)}</strong> — ${escHtml(lang === 'fa' ? f.description_fa : f.description_en)}</li>`).join('')}
          </ul>
        </div>
        <div class="atlas-entry-row" style="border:1px solid var(--void-border); border-radius:var(--radius-md);">
          <h3 style="margin:0 0 10px; color:var(--void-primary);">${lang === 'fa' ? 'الگوریتم‌های آزمایشگاهی مرتبط' : 'Related Lab Algorithms'}</h3>
          <div style="display:flex; flex-direction:column; gap:8px;">
            ${domainAlgs
              .slice(0, 6)
              .map(
                (a) => `
              <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
                <span>${escHtml(lang === 'fa' ? a.name_fa : a.name_en)}</span>
                <button type="button" class="void-btn" data-open-alg="${escHtml(a.id)}">${lang === 'fa' ? 'اجرا در آزمایشگاه' : 'Run in Lab'}</button>
              </div>`,
              )
              .join('')}
          </div>
        </div>
      </div>
    </div>
  `;
}
