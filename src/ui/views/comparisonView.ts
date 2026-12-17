import { ModelRecord } from '../../types/atlas';
import { escHtml } from '../i18n';
import { renderComparisonRadarSvg } from '../svgCharts';
import { AtlasViewContext } from './viewContext';

export function renderComparisonView(ctx: AtlasViewContext): string {
  const { lang, models, compareModelIds } = ctx;
  const selectedModels = models.filter((m) => compareModelIds.includes(m.id)).slice(0, 4);
  const activeModels = selectedModels.length >= 2 ? selectedModels : models.slice(0, 3);

  const allAxes: { key: keyof ModelRecord['comparison_metrics']; en: string; fa: string }[] = [
    { key: 'accuracy', en: 'Accuracy', fa: 'دقت' },
    { key: 'precision', en: 'Precision', fa: 'صحت (Precision)' },
    { key: 'recall', en: 'Recall', fa: 'بازخوانی (Recall)' },
    { key: 'f1', en: 'F1 Score', fa: 'امتیاز F1' },
    { key: 'calibration', en: 'Calibration', fa: 'کالیبراسیون' },
    { key: 'robustness', en: 'Robustness', fa: 'مقاومت' },
    { key: 'generalization', en: 'Generalization', fa: 'قدرت تعمیم' },
    { key: 'latency', en: 'Speed (Inv. Latency)', fa: 'سرعت (تأخیر پایین)' },
    { key: 'throughput', en: 'Throughput', fa: 'توان خروجی' },
    { key: 'memoryConsumption', en: 'Memory Efficiency', fa: 'کارایی حافظه' },
    { key: 'parameterCount', en: 'Compactness (Params)', fa: 'فشردگی پارامتر' },
    { key: 'trainingCost', en: 'Training Economy', fa: 'صرفه آموزش' },
    { key: 'inferenceCost', en: 'Inference Economy', fa: 'صرفه استنتاج' },
    { key: 'dataEfficiency', en: 'Data Efficiency', fa: 'کارایی داده' },
    { key: 'interpretability', en: 'Interpretability', fa: 'تفسیرپذیری' },
    { key: 'energyEfficiency', en: 'Energy Efficiency', fa: 'بهره‌وری انرژی' },
  ];

  const radarAxes = allAxes.slice(0, 8).map((a) => ({ key: a.key, label: lang === 'fa' ? a.fa : a.en }));

  return `
    <div class="atlas-container atlas-surface-panel" style="margin-block:16px;">
      <div class="void-meta-line" style="margin-bottom:6px;">
        <span class="mono-num">16-AXIS EVALUATION MATRIX · VERIFIED / ESTIMATED TRANSPARENCY</span>
      </div>
      <h1 class="void-type-3d-sub" style="margin:4px 0 10px;">
        ${lang === 'fa' ? 'موتور مقایسه ۱۶محوره مدل‌ها' : 'Model Comparison Engine (16 Axes)'}
      </h1>
      <p style="color:var(--void-muted); max-width:76ch; margin:0 0 18px;">
        ${lang === 'fa'
          ? 'تمام معیارها دارای برچسب شفاف Verified / Estimated / Unknown و هشدار پروتکل ارزیابی هستند تا از مقایسه‌های گمراه‌کننده جلوگیری شود.'
          : 'Every metric carries explicit Verified / Estimated / Unknown provenance tags and evaluation protocol caveats to prevent misleading cross-domain comparisons.'}
      </p>

      <!-- MODEL PICKER CHIPS -->
      <div style="display:flex; flex-wrap:wrap; gap:8px; margin-bottom:22px;">
        ${models
          .map((m) => {
            const active = activeModels.some((x) => x.id === m.id);
            return `
            <button type="button" class="void-btn ${active ? 'void-btn-primary' : ''}" data-toggle-compare="${escHtml(m.id)}">
              ${active ? '✓ ' : '+ '}${escHtml(m.acronym)} · ${escHtml(lang === 'fa' ? m.name_fa : m.name_en)}
            </button>`;
          })
          .join('')}
      </div>

      <div class="void-grid-2" style="align-items:center; margin-bottom:26px;">
        <div class="void-glass-plane" style="padding:18px;">
          <h3 style="margin:0 0 10px; color:var(--void-primary);">${lang === 'fa' ? 'نمودار راداری چندمحوره' : 'Multi-Axis Capability Radar'}</h3>
          ${renderComparisonRadarSvg(activeModels, radarAxes, lang)}
        </div>

        <div style="display:flex; flex-direction:column; gap:12px;">
          <h3 style="margin:0; color:var(--void-primary);">${lang === 'fa' ? 'محدودیت‌ها و شرایط پروتکل مقایسه' : 'Protocol & Hardware Caveats'}</h3>
          ${activeModels
            .map(
              (m) => `
            <div class="atlas-entry-row" style="border:1px solid var(--void-border); border-radius:var(--radius-sm); padding:12px 14px;">
              <strong style="color:var(--void-text);">${escHtml(m.acronym)} (${escHtml(m.comparison_metrics.parameterCount.label)})</strong>
              <p style="margin:4px 0 0; font-size:0.86rem; color:var(--void-muted);">
                ${escHtml(lang === 'fa' ? m.comparison_metrics.protocolCaveat.fa : m.comparison_metrics.protocolCaveat.en)}
              </p>
            </div>`,
            )
            .join('')}
        </div>
      </div>

      <!-- FULL 16-AXIS TABLE -->
      <div class="void-table-wrap">
        <table style="width:100%; border-collapse:collapse; font-size:0.88rem;">
          <thead>
            <tr style="border-bottom:1px solid var(--void-border-strong); text-align:start;">
              <th style="padding:10px 12px; color:var(--void-primary);">${lang === 'fa' ? 'محور ارزیابی' : 'Evaluation Axis'}</th>
              ${activeModels
                .map(
                  (m) => `<th style="padding:10px 12px; color:var(--void-text);">${escHtml(lang === 'fa' ? m.name_fa : m.name_en)}</th>`,
                )
                .join('')}
            </tr>
          </thead>
          <tbody>
            ${allAxes
              .map(
                (ax) => `
              <tr style="border-bottom:1px solid var(--void-border);">
                <td style="padding:10px 12px; font-weight:600;">${escHtml(lang === 'fa' ? ax.fa : ax.en)}</td>
                ${activeModels
                  .map((m) => {
                    const cell: any = m.comparison_metrics[ax.key];
                    const score = ax.key === 'parameterCount' ? cell.label : `${cell.value}/100`;
                    const statusCls = cell.status === 'Verified' ? 'status-verified' : cell.status === 'Estimated' ? 'status-partial' : 'status-disputed';
                    return `
                      <td style="padding:10px 12px;">
                        <div class="mono-num" style="font-weight:600;">${escHtml(String(score))}</div>
                        <div class="mono-num ${statusCls}" style="font-size:0.74rem;">${escHtml(cell.status)}</div>
                      </td>`;
                  })
                  .join('')}
              </tr>`,
              )
              .join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}
