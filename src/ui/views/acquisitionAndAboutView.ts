import { runAtlasValidationSuite, AtlasValidationSuiteResult } from '../../services/validation';
import { AcquisitionLogItem } from '../../types/atlas';
import { escHtml } from '../i18n';
import { AtlasViewContext, renderVerificationBadge } from './viewContext';

export interface AcquisitionUiState {
  query: string;
  sourceApi: 'OpenAlex' | 'Crossref';
  running: boolean;
  activeStage: AcquisitionLogItem['stage'] | '';
  importStatus: string;
  validationResult: AtlasValidationSuiteResult | null;
}

export function renderAcquisitionAndAboutView(
  ctx: AtlasViewContext,
  mode: 'acquisition' | 'about',
  acqState: AcquisitionUiState,
): string {
  const { lang } = ctx;

  if (mode === 'about') {
    return `
      <div class="atlas-container atlas-surface-panel" style="margin-block:16px;">
        <div class="void-meta-line"><span class="mono-num">SYSTEM ARCHITECTURE & VERIFICATION CONSTITUTION</span></div>
        <h1 class="void-type-3d" style="margin:8px 0 14px;">THE AI ATLAS</h1>
        <p style="font-size:1.1rem; color:var(--void-secondary); max-width:72ch;">
          ${lang === 'fa'
            ? 'پلتفرم علمی، پژوهشی و فضایی برای مستندسازی، تحلیل ریاضی، شبیه‌سازی الگوریتمی و رصد سه‌بعدی دانش هوش مصنوعی.'
            : 'A bilingual, WebXR-capable scientific encyclopedia and computational laboratory built on strict provenance, interactive simulation, and VOID CINEMA spatial aesthetics.'}
        </p>
        <div class="void-chrome-bar" style="margin-block:22px;"></div>
        <div class="void-grid-2">
          <div class="atlas-entry-row" style="border:1px solid var(--void-border); border-radius:var(--radius-md);">
            <h3 style="color:var(--void-primary); margin:0 0 8px;">${lang === 'fa' ? 'اصول ضدجعل و دقت علمی' : 'Anti-Fabrication & Provenance Standard'}</h3>
            <p style="margin:0;">
              ${lang === 'fa'
                ? 'تمامی رکوردها دارای شناسه یکتا بدون تکرار دوزبانه هستند. هر مقاله از طریق API رسمی OpenAlex/Crossref با DOI واقعی دریافت می‌شود و متریک‌های مقایسه‌ای به صراحت با برچسب‌های Verified / Estimated / Unknown مشخص شده‌اند.'
                : 'Every scientific entity shares one canonical ID across English and Persian. Live papers come strictly from OpenAlex and Crossref APIs with explicit DOI provenance, and comparison axes distinguish Verified, Estimated, and Unknown data.'}
            </p>
          </div>
          <div class="atlas-entry-row" style="border:1px solid var(--void-border); border-radius:var(--radius-md);">
            <h3 style="color:var(--void-primary); margin:0 0 8px;">${lang === 'fa' ? 'معماری فضایی XR Blocks' : 'Spatial Computing & Responsive Shell'}</h3>
            <p style="margin:0;">
              ${lang === 'fa'
                ? 'رصدخانه سه‌بعدی با XR Blocks و Three.js روی هدست‌های Android XR و شبیه‌ساز دسکتاپ کار می‌کند و در کنار آن رابط دانشنامه‌ای کاملاً واکنش‌گرا برای موبایل، تبلت و مانیتورهای 4K ارائه شده است.'
                : 'The 3D Spatial Observatory runs natively on WebXR devices via XR Blocks and Three.js alongside a fluid, keyboard-accessible, RTL/LTR responsive encyclopedia interface.'}
            </p>
          </div>
        </div>
      </div>
    `;
  }

  const valResult =
    acqState.validationResult ??
    runAtlasValidationSuite({
      models: ctx.models,
      families: ctx.families,
      algorithms: ctx.algorithms,
      researchers: ctx.researchers,
      papers: ctx.papers,
      issues: ctx.issues,
      timeline: ctx.timeline,
      gaps: ctx.gaps,
      glossary: ctx.glossary,
    });

  const stages: AcquisitionLogItem['stage'][] = [
    'Discover', 'Retrieve', 'Parse', 'Normalize', 'Deduplicate',
    'Classify', 'Verify', 'Link', 'Index', 'Publish',
  ];

  return `
    <div class="atlas-container atlas-surface-panel" style="margin-block:16px;">
      <div class="void-meta-line" style="margin-bottom:6px;">
        <span class="mono-num">AUTONOMOUS KNOWLEDGE ENGINE · JSON I/O · AUTOMATED VALIDATION</span>
      </div>
      <h1 class="void-type-3d-sub" style="margin:4px 0 18px;">
        ${lang === 'fa' ? 'توسعه خودکار دانش، تبادل JSON و اعتبارسنجی کیفیت' : 'Autonomous Acquisition, Data Exchange & Quality Verification'}
      </h1>

      <!-- 10-STAGE ACQUISITION ENGINE -->
      <section class="void-glass-plane" style="padding:18px; margin-bottom:24px;">
        <h2 style="margin:0 0 8px; color:var(--void-primary);">
          ${lang === 'fa' ? 'خط لوله ۱۰مرحله‌ای جذب دانش علمی (صف بررسی انسانی)' : '10-Stage Autonomous Acquisition Pipeline (Staged Review Queue)'}
        </h2>
        <div style="display:flex; flex-wrap:wrap; gap:6px; margin-bottom:14px;">
          ${stages
            .map(
              (st, idx) => `<span class="mono-num" style="font-size:0.74rem; padding:4px 8px; border:1px solid ${acqState.activeStage === st ? 'var(--void-primary)' : 'var(--void-border)'}; border-radius:var(--radius-sm); color:${acqState.activeStage === st ? 'var(--void-primary)' : 'var(--void-muted)'};">${idx + 1}. ${st}</span>`,
            )
            .join('')}
        </div>

        <form id="acq-run-form" style="display:flex; flex-wrap:wrap; gap:10px; align-items:center;">
          <input type="text" id="acq-query-input" class="void-input" style="flex:1 1 min(100%, 240px);" value="${escHtml(acqState.query)}"
            placeholder="${lang === 'fa' ? 'موضوع پژوهش برای کشف خودکار (مثلاً Neural Operators)...' : 'Research topic to discover (e.g. Neural Operators)...'}" />
          <select id="acq-source-select" class="void-select" style="flex:1 1 150px; max-width:min(100%, 200px);">
            <option value="OpenAlex" ${acqState.sourceApi === 'OpenAlex' ? 'selected' : ''}>OpenAlex</option>
            <option value="Crossref" ${acqState.sourceApi === 'Crossref' ? 'selected' : ''}>Crossref</option>
          </select>
          <button type="submit" class="void-btn void-btn-primary" ${acqState.running ? 'disabled' : ''}>
            ${acqState.running ? (lang === 'fa' ? 'در حال اجرای چرخه...' : 'Running 10-Stage Cycle...') : (lang === 'fa' ? 'اجرای چرخه جذب دانش' : 'Run Acquisition Cycle')}
          </button>
        </form>

        <!-- HUMAN VERIFICATION QUEUE -->
        <div style="margin-top:18px;">
          <h3 style="margin:0 0 10px; font-size:1rem;">
            ${lang === 'fa' ? 'صف راستی‌آزمایی و تأیید انسانی:' : 'Human Verification Review Queue:'} (${ctx.reviewQueue.length})
          </h3>
          ${ctx.reviewQueue.length === 0
            ? `<p style="color:var(--void-muted); font-size:0.88rem; margin:0;">${lang === 'fa' ? 'صف بررسی خالی است. یک چرخه جذب دانش اجرا کنید تا رکوردهای جدید بدون تکرار در اینجا قرار گیرند.' : 'Review queue is empty. Run an acquisition cycle to stage deduplicated API records for approval.'}</p>`
            : `<div style="display:flex; flex-direction:column; gap:10px;">
                ${ctx.reviewQueue
                  .map(
                    (cand) => `
                  <div class="atlas-entry-row" style="border:1px solid var(--void-border); border-radius:var(--radius-sm); display:flex; flex-wrap:wrap; justify-content:space-between; gap:12px; align-items:center;">
                    <div class="void-flex-main">
                      <div class="void-meta-line">
                        <span class="mono-num">${cand.year}</span> · <span>${escHtml(cand.venue)}</span>
                        ${cand.doi ? `· <span class="mono-num">DOI: ${escHtml(cand.doi)}</span>` : ''}
                        · ${renderVerificationBadge(cand.verification_status, lang)}
                      </div>
                      <strong>${escHtml(cand.name_en)}</strong>
                    </div>
                    <div style="display:flex; gap:8px;">
                      <button type="button" class="void-btn void-btn-primary" data-approve-paper="${escHtml(cand.id)}">${lang === 'fa' ? '✓ تأیید و انتشار' : '✓ Approve'}</button>
                      <button type="button" class="void-btn" data-reject-paper="${escHtml(cand.id)}">${lang === 'fa' ? '✕ رد' : '✕ Reject'}</button>
                    </div>
                  </div>`,
                  )
                  .join('')}
              </div>`}
        </div>

        <!-- ACQUISITION LOGS -->
        ${ctx.acquisitionLogs.length
          ? `<div style="margin-top:16px;">
              <strong style="font-size:0.86rem; color:var(--void-muted);">${lang === 'fa' ? 'گزارش چرخه‌های اخیر:' : 'Recent Acquisition Logs:'}</strong>
              <div class="mono-num" style="font-size:0.78rem; margin-top:6px; display:flex; flex-direction:column; gap:4px;">
                ${ctx.acquisitionLogs
                  .slice(0, 5)
                  .map((l) => `<div>[${escHtml(l.timestamp.slice(0, 19))}] ${escHtml(l.sourceApi)} "${escHtml(l.query)}" — ${escHtml(l.notes)}</div>`)
                  .join('')}
              </div>
            </div>`
          : ''}
      </section>

      <!-- JSON EXPORT / IMPORT & VALIDATION SUITE -->
      <div class="void-grid-2">
        <section class="atlas-entry-row" style="border:1px solid var(--void-border); border-radius:var(--radius-md);">
          <h2 style="margin:0 0 10px; color:var(--void-primary);">
            ${lang === 'fa' ? 'برون‌ریزی و درون‌ریزی جامع JSON' : 'Schema-Validated JSON Export & Import'}
          </h2>
          <p style="font-size:0.9rem; color:var(--void-muted); margin:0 0 14px;">
            ${lang === 'fa'
              ? 'خروجی کامل شامل ۷۰+ خانواده، مدل‌ها، مقالات، الگوریتم‌ها و گراف دانش به‌همراه بازیابی از فایل JSON.'
              : 'Export the full bilingual scientific snapshot or import custom models, families, and papers from JSON.'}
          </p>
          <div style="display:flex; flex-wrap:wrap; gap:10px; align-items:center;">
            <button type="button" class="void-btn void-btn-primary" id="export-atlas-json">
              ↓ ${lang === 'fa' ? 'دانلود نسخه کامل JSON' : 'Export Full Atlas JSON'}
            </button>
            <label class="void-btn" style="cursor:pointer;">
              ↑ ${lang === 'fa' ? 'بارگذاری فایل JSON' : 'Import Atlas JSON'}
              <input type="file" id="import-atlas-json" accept="application/json,.json" style="display:none;" />
            </label>
          </div>
          ${acqState.importStatus ? `<p class="mono-num" style="margin:10px 0 0; font-size:0.82rem; color:var(--void-primary);">${escHtml(acqState.importStatus)}</p>` : ''}
        </section>

        <section class="atlas-entry-row" style="border:1px solid var(--void-border); border-radius:var(--radius-md);">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:10px;">
            <h2 style="margin:0; color:var(--void-primary);">
              ${lang === 'fa' ? 'راستی‌آزمایی خودکار داده‌ها' : 'Automated Data Validation Suite'}
            </h2>
            <button type="button" class="void-btn" id="run-validation-btn">
              ${lang === 'fa' ? 'اجرای مجدد تست‌ها' : 'Run Validation'}
            </button>
          </div>
          <div class="void-meta-line" style="margin-bottom:10px;">
            <strong class="mono-num status-verified">${valResult.passedCount}/${valResult.totalCount} Checks Passed</strong>
          </div>
          <div style="display:flex; flex-direction:column; gap:6px; font-size:0.84rem;">
            ${valResult.items
              .map(
                (it) => `
              <div>
                <span class="mono-num ${it.passed ? 'status-verified' : 'status-disputed'}">${it.passed ? 'PASS' : 'FAIL'}</span>
                <strong> ${escHtml(it.checkName)}</strong>
                <span style="color:var(--void-muted);"> — ${escHtml(it.details)}</span>
              </div>`,
              )
              .join('')}
          </div>
        </section>
      </div>
    </div>
  `;
}
