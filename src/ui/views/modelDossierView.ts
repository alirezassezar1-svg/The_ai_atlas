import { LearningDepth, ModelRecord } from '../../types/atlas';
import { escHtml, t, UI_STRINGS } from '../i18n';
import { renderArchitectureDagSvg } from '../svgCharts';
import { AtlasViewContext, linkifyGlossaryText, renderVerificationBadge } from './viewContext';

export function renderModelDetailView(ctx: AtlasViewContext, model: ModelRecord): string {
  const { lang, learningDepth, glossary, families, researchers, papers } = ctx;
  const s = model.sections;
  const fam = families.find((f) => f.id === model.family_id);
  const depthLabels: { id: LearningDepth; label: { en: string; fa: string } }[] = [
    { id: 'beginner', label: UI_STRINGS.depthBeginner },
    { id: 'intermediate', label: UI_STRINGS.depthIntermediate },
    { id: 'advanced', label: UI_STRINGS.depthAdvanced },
  ];

  const bt = (pair: { en: string; fa: string }) =>
    linkifyGlossaryText(lang === 'fa' ? pair.fa : pair.en, glossary);

  const levelPanel =
    learningDepth === 'beginner'
      ? `
        <div class="void-grid-2">
          <div>
            <strong style="color:var(--void-primary);">${lang === 'fa' ? 'توضیح ساده:' : 'Plain Summary:'}</strong>
            <p>${bt(model.learning_levels.beginner.summary)}</p>
            <strong style="color:var(--void-primary);">${lang === 'fa' ? 'مثال ملموس:' : 'Real-World Example:'}</strong>
            <p style="margin-bottom:0">${bt(model.learning_levels.beginner.real_world_example)}</p>
          </div>
          <div>
            <strong style="color:var(--void-primary);">${lang === 'fa' ? 'مدل ذهنی:' : 'Mental Model:'}</strong>
            <p style="margin-bottom:0">${bt(model.learning_levels.beginner.mental_model)}</p>
          </div>
        </div>`
      : learningDepth === 'intermediate'
        ? `
        <div class="void-grid-2">
          <div>
            <strong style="color:var(--void-primary);">${lang === 'fa' ? 'تحلیل میانی:' : 'Architectural Summary:'}</strong>
            <p>${bt(model.learning_levels.intermediate.summary)}</p>
            <strong style="color:var(--void-primary);">${lang === 'fa' ? 'گام‌های الگوریتمی:' : 'Algorithmic Walkthrough:'}</strong>
            <p style="margin-bottom:0">${bt(model.learning_levels.intermediate.algorithm_walkthrough)}</p>
          </div>
          <div>
            <strong style="color:var(--void-primary);">${lang === 'fa' ? 'یادداشت مقایسه‌ای:' : 'Comparative Trade-off:'}</strong>
            <p style="margin-bottom:0">${bt(model.learning_levels.intermediate.comparison_note)}</p>
          </div>
        </div>`
        : `
        <div class="void-grid-2">
          <div>
            <strong style="color:var(--void-primary);">${lang === 'fa' ? 'صورت‌بندی پیشرفته:' : 'Formal Theory:'}</strong>
            <p>${bt(model.learning_levels.advanced.summary)}</p>
            <strong style="color:var(--void-primary);">${lang === 'fa' ? 'طرح اثبات / قضیه:' : 'Proof / Theoretical Equivalence:'}</strong>
            <p style="margin-bottom:0">${bt(model.learning_levels.advanced.proof_sketch)}</p>
          </div>
          <div>
            <strong style="color:var(--void-primary);">${lang === 'fa' ? 'پیچیدگی دقیق و حافظه:' : 'Exact Complexity & Hardware Bounds:'}</strong>
            <p style="margin-bottom:0">${bt(model.learning_levels.advanced.complexity_note)}</p>
          </div>
        </div>`;

  const linkedResearchers = researchers.filter((r) => model.researchers.includes(r.id));
  const linkedPapers = papers.filter((p) => model.papers.includes(p.id) || p.id === s.literature_detail.original_paper_id);

  return `
    <div class="atlas-container atlas-surface-panel" style="margin-block:16px;">
      <!-- BACK & ACTIONS HEADER -->
      <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:10px; margin-bottom:18px;">
        <button type="button" class="void-btn" id="back-to-models">
          ${lang === 'fa' ? '→ بازگشت به فهرست مدل‌ها' : '← Back to Model Directory'}
        </button>
        <div style="display:flex; flex-wrap:wrap; gap:8px;">
          <button type="button" class="void-btn" data-spatial-focus="${escHtml(model.id)}">
            ✦ ${lang === 'fa' ? 'نمایش در رصدخانه سه‌بعدی' : 'Focus in 3D Observatory'}
          </button>
          <button type="button" class="void-btn" data-toggle-compare="${escHtml(model.id)}">
            ${ctx.compareModelIds.includes(model.id) ? '✓ ' : '+ '}${lang === 'fa' ? 'مقایسه ۱۶محوره' : 'Compare Model'}
          </button>
        </div>
      </div>

      <!-- A. IDENTITY -->
      <section id="sec-a" style="margin-bottom:24px;">
        <div class="void-meta-line" style="margin-bottom:8px;">
          <span class="mono-num" style="color:var(--void-primary); font-weight:700;">ID: ${escHtml(model.id)}</span>
          <span>·</span>
          <span class="mono-num">${escHtml(model.acronym)}</span>
          <span>·</span>
          <span class="mono-num">${model.first_publication_year}</span>
          <span>·</span>
          ${renderVerificationBadge(model.verification_status, lang)}
          <span>·</span>
          <span class="mono-num">${lang === 'fa' ? 'اطمینان:' : 'Confidence:'} ${(model.confidence * 100).toFixed(0)}%</span>
        </div>
        <h1 class="void-type-3d" style="margin:0 0 10px;">
          ${escHtml(lang === 'fa' ? model.name_fa : model.name_en)}
        </h1>
        <div class="void-meta-line" style="margin-bottom:12px;">
          <span><strong>${lang === 'fa' ? 'نام متعارف:' : 'Canonical:'}</strong> ${escHtml(model.canonical_name)}</span>
          <span>·</span>
          <span><strong>${lang === 'fa' ? 'خانواده:' : 'Family:'}</strong> ${escHtml(fam ? (lang === 'fa' ? fam.name_fa : fam.name_en) : model.family_id)}</span>
          <span>·</span>
          <span><strong>${lang === 'fa' ? 'زیرخانواده:' : 'Subfamily:'}</strong> ${escHtml(lang === 'fa' ? model.subfamily.fa : model.subfamily.en)}</span>
        </div>
        <p style="font-size:1.05rem; color:var(--void-secondary); max-width:78ch; margin:0 0 10px;">
          ${bt({ en: model.description_en, fa: model.description_fa })}
        </p>
        ${model.aliases.length ? `<div class="void-meta-line"><span><strong>${lang === 'fa' ? 'نام‌های جایگزین:' : 'Aliases:'}</strong> ${escHtml(model.aliases.join(' · '))}</span></div>` : ''}
      </section>

      <!-- MULTI-DEPTH LEARNING LEVEL SWITCHER -->
      <section class="void-glass-plane" style="padding:18px 20px; margin-bottom:26px;">
        <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:12px; margin-bottom:14px;">
          <span style="font-weight:600; color:var(--void-text);">
            ${lang === 'fa' ? 'تنظیم سطح عمق یادگیری (کلیک روی واژه‌های خط‌چین برای مشاهده واژه‌نامه):' : 'Learning Depth Mode (click dashed technical terms for instant glossary):'}
          </span>
          <div class="void-tabs" style="border:none; padding:0;">
            ${depthLabels
              .map(
                (d) => `<button type="button" class="void-tab ${learningDepth === d.id ? 'active' : ''}" data-set-depth="${d.id}">${escHtml(t(d.label, lang))}</button>`,
              )
              .join('')}
          </div>
        </div>
        ${levelPanel}
      </section>

      <!-- 12-SECTION ENCYCLOPEDIA DOSSIER (B–L) -->
      <div style="display:flex; flex-direction:column; gap:26px;">
        <section class="atlas-entry-row">
          <h2 style="margin:0 0 12px; color:var(--void-primary);">B. ${lang === 'fa' ? 'تعریف علمی و تاریخچه' : 'Scientific Definition & Historical Origins'}</h2>
          <div class="void-grid-2">
            <div>
              <p><strong>${lang === 'fa' ? 'تعریف صوری:' : 'Formal Definition:'}</strong> ${bt(s.definition.formal)}</p>
              <p><strong>${lang === 'fa' ? 'شهود مفهومی:' : 'Intuitive Explanation:'}</strong> ${bt(s.definition.intuitive)}</p>
              <p><strong>${lang === 'fa' ? 'بیان ریاضی:' : 'Mathematical Definition:'}</strong> ${bt(s.definition.mathematical)}</p>
            </div>
            <div>
              <p><strong>${lang === 'fa' ? 'زمینه تاریخی:' : 'Historical Context:'}</strong> ${bt(s.definition.historical_context)}</p>
              <p><strong>${lang === 'fa' ? 'نوآوری اصلی:' : 'Main Scientific Contribution:'}</strong> ${bt(s.definition.main_contribution)}</p>
            </div>
          </div>
        </section>

        <section class="atlas-entry-row">
          <h2 style="margin:0 0 12px; color:var(--void-primary);">C. ${lang === 'fa' ? 'پژوهشگران، بنیان‌گذاران و نهادها' : 'Researchers, Creators & Institutions'}</h2>
          <div class="void-grid-2">
            <div>
              <p><strong>${lang === 'fa' ? 'نویسندگان اصلی:' : 'Original Authors:'}</strong> ${escHtml(s.creators_detail.original_authors.join(', '))}</p>
              <p><strong>${lang === 'fa' ? 'بنیان‌گذاران / طراحان:' : 'Key Inventors:'}</strong> ${escHtml(s.creators_detail.inventors.join(', '))}</p>
              <p><strong>${lang === 'fa' ? 'مشارکت‌کنندگان مهم:' : 'Important Contributors:'}</strong> ${escHtml(s.creators_detail.important_contributors.join(', '))}</p>
            </div>
            <div>
              <p><strong>${lang === 'fa' ? 'گروه‌ها و آزمایشگاه‌ها:' : 'Research Groups & Labs:'}</strong> ${escHtml([...s.creators_detail.research_groups, ...s.creators_detail.laboratories].join(', '))}</p>
              <p><strong>${lang === 'fa' ? 'دانشگاه‌ها:' : 'Universities:'}</strong> ${escHtml(s.creators_detail.universities.join(', ') || 'Independent / Industry')}</p>
              ${linkedResearchers.length ? `<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:8px;">${linkedResearchers.map((r) => `<button type="button" class="void-btn" data-open-researcher="${escHtml(r.id)}">${escHtml(lang === 'fa' ? r.name_fa : r.name_en)}</button>`).join('')}</div>` : ''}
            </div>
          </div>
        </section>

        <section class="atlas-entry-row">
          <h2 style="margin:0 0 12px; color:var(--void-primary);">D. ${lang === 'fa' ? 'ادبیات علمی و مقالات کلیدی' : 'Research Literature & Key Papers'}</h2>
          <div class="void-grid-2">
            <div>
              <p><strong>${lang === 'fa' ? 'مقالات بنیادی:' : 'Foundational Papers:'}</strong></p>
              <ul>${s.literature_detail.foundational_papers.map((x) => `<li>${escHtml(x)}</li>`).join('')}</ul>
              <p><strong>${lang === 'fa' ? 'توسعه‌ها و نسخه‌های مهم:' : 'Important Extensions:'}</strong></p>
              <ul>${s.literature_detail.important_extensions.map((x) => `<li>${escHtml(x)}</li>`).join('')}</ul>
            </div>
            <div>
              <p><strong>${lang === 'fa' ? 'پژوهش‌های جدید و مقالات مروری:' : 'Recent Research & Surveys:'}</strong></p>
              <ul>${[...s.literature_detail.recent_research, ...s.literature_detail.review_papers, ...s.literature_detail.surveys].map((x) => `<li>${escHtml(x)}</li>`).join('')}</ul>
              ${linkedPapers.length ? `<p><strong>${lang === 'fa' ? 'رکوردهای نمایه‌شده با DOI:' : 'Indexed DOI Records:'}</strong> ${linkedPapers.map((p) => `${escHtml(p.name_en)} (${p.year}${p.doi ? `, DOI: ${escHtml(p.doi)}` : ''})`).join(' · ')}</p>` : ''}
            </div>
          </div>
        </section>

        <section class="atlas-entry-row">
          <h2 style="margin:0 0 12px; color:var(--void-primary);">E. ${lang === 'fa' ? 'الگوریتم‌های بنیادی و بهینه‌سازی' : 'Algorithms & Computational Procedures'}</h2>
          <div class="void-grid-auto">
            <div><strong>${lang === 'fa' ? 'هسته:' : 'Core:'}</strong><ul>${s.algorithms_detail.core.map((a) => `<li>${escHtml(a)}</li>`).join('')}</ul></div>
            <div><strong>${lang === 'fa' ? 'آموزش و بهینه‌سازی:' : 'Training & Optimization:'}</strong><ul>${[...s.algorithms_detail.training, ...s.algorithms_detail.optimization].map((a) => `<li>${escHtml(a)}</li>`).join('')}</ul></div>
            <div><strong>${lang === 'fa' ? 'استنتاج و تقریب:' : 'Inference & Approximation:'}</strong><ul>${[...s.algorithms_detail.inference, ...s.algorithms_detail.approximation].map((a) => `<li>${escHtml(a)}</li>`).join('')}</ul></div>
            <div><strong>${lang === 'fa' ? 'روش‌های عددی:' : 'Numerical & Search:'}</strong><ul>${[...s.algorithms_detail.numerical, ...s.algorithms_detail.search].map((a) => `<li>${escHtml(a)}</li>`).join('')}</ul></div>
          </div>
        </section>

        <section class="atlas-entry-row">
          <h2 style="margin:0 0 12px; color:var(--void-primary);">F. ${lang === 'fa' ? 'مبانی ریاضی و معادلات اصلی' : 'Mathematical Foundations & Equations'}</h2>
          <div style="display:flex; flex-direction:column; gap:12px; margin-bottom:14px;">
            ${s.mathematics_detail.equations
              .map(
                (eq) => `
              <div>
                <div style="font-weight:600; margin-bottom:4px;">${escHtml(lang === 'fa' ? eq.title.fa : eq.title.en)}</div>
                <div class="math-block">${escHtml(eq.latex)}</div>
                <p style="margin:6px 0 0; font-size:0.9rem; color:var(--void-muted);">${bt(eq.explanation)}</p>
              </div>`,
              )
              .join('')}
          </div>
          <div class="void-grid-2">
            <div>
              <p><strong>${lang === 'fa' ? 'تابع هدف و زیان:' : 'Objective & Loss Function:'}</strong> ${bt(s.mathematics_detail.objective_function)} — ${bt(s.mathematics_detail.loss_function)}</p>
              <p><strong>${lang === 'fa' ? 'توزیع احتمالاتی:' : 'Probability Distributions:'}</strong> ${bt(s.mathematics_detail.probability_distributions)}</p>
            </div>
            <div>
              <p><strong>${lang === 'fa' ? 'محاسبه گرادیان:' : 'Gradient Computation:'}</strong> ${bt(s.mathematics_detail.gradient_computation)}</p>
              <p><strong>${lang === 'fa' ? 'پیچیدگی محاسباتی:' : 'Computational Complexity:'}</strong> ${bt(s.mathematics_detail.computational_complexity)}</p>
            </div>
          </div>
        </section>

        <section class="atlas-entry-row">
          <h2 style="margin:0 0 12px; color:var(--void-primary);">G. ${lang === 'fa' ? 'معماری داخلی و جریان داده' : 'Architecture & Computational Graph'}</h2>
          ${renderArchitectureDagSvg(s.architecture_detail.graph_nodes, s.architecture_detail.graph_edges, lang)}
          <div class="void-grid-2" style="margin-top:16px;">
            <div>
              <p><strong>${lang === 'fa' ? 'ورودی:' : 'Input:'}</strong> ${bt(s.architecture_detail.input)}</p>
              <p><strong>${lang === 'fa' ? 'لایه‌های پردازشی:' : 'Processing Layers:'}</strong> ${bt(s.architecture_detail.processing_layers)}</p>
              <p><strong>${lang === 'fa' ? 'اجزای داخلی:' : 'Internal Components:'}</strong> ${bt(s.architecture_detail.internal_components)}</p>
            </div>
            <div>
              <p><strong>${lang === 'fa' ? 'حافظه و توجه:' : 'Memory & Attention:'}</strong> ${bt(s.architecture_detail.memory)} · ${bt(s.architecture_detail.attention)}</p>
              <p><strong>${lang === 'fa' ? 'خروجی و جریان داده:' : 'Output & Data Flow:'}</strong> ${bt(s.architecture_detail.output)} — ${bt(s.architecture_detail.data_flow)}</p>
            </div>
          </div>
        </section>

        <section class="atlas-entry-row">
          <h2 style="margin:0 0 12px; color:var(--void-primary);">H. ${lang === 'fa' ? 'داده‌ها، سخت‌افزار و مهندسی استقرار' : 'Data, Hardware & Engineering Pipeline'}</h2>
          <div class="void-grid-2">
            <div>
              <p><strong>${lang === 'fa' ? 'دیتاست‌های موردنیاز:' : 'Required Datasets:'}</strong> ${escHtml(s.engineering_detail.required_datasets.join(', '))}</p>
              <p><strong>${lang === 'fa' ? 'پیش‌پردازش:' : 'Preprocessing:'}</strong> ${bt(s.engineering_detail.data_preprocessing)}</p>
              <p><strong>${lang === 'fa' ? 'خط لوله آموزش:' : 'Training Pipeline:'}</strong> ${bt(s.engineering_detail.training_pipeline)}</p>
              <p><strong>${lang === 'fa' ? 'سخت‌افزار:' : 'Hardware:'}</strong> ${bt(s.engineering_detail.hardware)}</p>
            </div>
            <div>
              <p class="mono-num"><strong>GPU VRAM:</strong> ${escHtml(s.engineering_detail.gpu_memory)} · <strong>Params:</strong> ${escHtml(s.engineering_detail.parameter_count)}</p>
              <p class="mono-num"><strong>Training Time:</strong> ${escHtml(s.engineering_detail.training_time)}</p>
              <p><strong>${lang === 'fa' ? 'استقرار و کوانتیزه‌سازی:' : 'Deployment & Quantization:'}</strong> ${bt(s.engineering_detail.deployment)} · ${bt(s.engineering_detail.quantization)}</p>
              <p><strong>${lang === 'fa' ? 'ترفندهای بهینه‌سازی:' : 'Optimization Tricks:'}</strong> ${bt(s.engineering_detail.optimization_tricks)}</p>
            </div>
          </div>
        </section>

        <section class="atlas-entry-row">
          <h2 style="margin:0 0 12px; color:var(--void-primary);">I. ${lang === 'fa' ? 'محدودیت‌ها و مشکلات مهندسی' : 'Limitations & Engineering Failure Modes'}</h2>
          <ul>${s.limitations_detail.failure_modes.map((fm) => `<li>${bt(fm)}</li>`).join('')}</ul>
          <div class="void-grid-2">
            <div>
              <p><strong>${lang === 'fa' ? 'سوگیری و داده:' : 'Bias & Data Demands:'}</strong> ${bt(s.limitations_detail.bias)} ${bt(s.limitations_detail.data_requirements)}</p>
              <p><strong>${lang === 'fa' ? 'مقیاس‌پذیری و گلوگاه:' : 'Scalability & Bottlenecks:'}</strong> ${bt(s.limitations_detail.scalability)} ${bt(s.limitations_detail.computational_bottlenecks)}</p>
            </div>
            <div>
              <p><strong>${lang === 'fa' ? 'ناپایداری عددی:' : 'Numerical Instability:'}</strong> ${bt(s.limitations_detail.numerical_instability)}</p>
              <p><strong>${lang === 'fa' ? 'تعمیم و تکرارپذیری:' : 'Generalization & Reproducibility:'}</strong> ${bt(s.limitations_detail.generalization_problems)} ${bt(s.limitations_detail.reproducibility)}</p>
            </div>
          </div>
        </section>

        <section class="atlas-entry-row">
          <h2 style="margin:0 0 12px; color:var(--void-primary);">J. ${lang === 'fa' ? 'ارزیابی، بنچمارک‌ها و تکرارپذیری' : 'Evaluation, Benchmarks & Reproducibility'}</h2>
          <div class="void-grid-2">
            <div>
              <p><strong>${lang === 'fa' ? 'دیتاست‌های بنچمارک:' : 'Benchmarks:'}</strong> ${escHtml(s.evaluation_detail.benchmark_datasets.join(', '))}</p>
              <p><strong>${lang === 'fa' ? 'معیارها:' : 'Metrics:'}</strong> ${escHtml(s.evaluation_detail.evaluation_metrics.join(', '))}</p>
              <p><strong>${lang === 'fa' ? 'مدل‌های پایه مقایسه:' : 'Baseline Models:'}</strong> ${escHtml(s.evaluation_detail.baseline_models.join(', '))}</p>
            </div>
            <div>
              <p><strong>${lang === 'fa' ? 'مطالعات حذف (Ablation):' : 'Ablation Studies:'}</strong> ${bt(s.evaluation_detail.ablation_studies)}</p>
              <p><strong>${lang === 'fa' ? 'معناداری آماری و چک‌لیست:' : 'Statistical Rigor & Checklist:'}</strong> ${bt(s.evaluation_detail.statistical_significance)} ${bt(s.evaluation_detail.reproducibility_checklist)}</p>
            </div>
          </div>
        </section>

        <section class="atlas-entry-row">
          <h2 style="margin:0 0 12px; color:var(--void-primary);">K. ${lang === 'fa' ? 'کاربردهای علمی و صنعتی' : 'Scientific & Industrial Applications'}</h2>
          <div class="void-grid-2">
            <div>
              <p><strong>${lang === 'fa' ? 'پژوهش:' : 'Research:'}</strong> ${bt(s.applications_detail.research)}</p>
              <p><strong>${lang === 'fa' ? 'صنعت:' : 'Industry:'}</strong> ${bt(s.applications_detail.industry)}</p>
              <p><strong>${lang === 'fa' ? 'پزشکی:' : 'Medicine:'}</strong> ${bt(s.applications_detail.medicine)}</p>
              <p><strong>${lang === 'fa' ? 'ریاضیات:' : 'Mathematics:'}</strong> ${bt(s.applications_detail.mathematics)}</p>
            </div>
            <div>
              <p><strong>${lang === 'fa' ? 'مهندسی:' : 'Engineering:'}</strong> ${bt(s.applications_detail.engineering)}</p>
              <p><strong>${lang === 'fa' ? 'آموزش:' : 'Education:'}</strong> ${bt(s.applications_detail.education)}</p>
              <p><strong>${lang === 'fa' ? 'رباتیک:' : 'Robotics:'}</strong> ${bt(s.applications_detail.robotics)}</p>
              <p><strong>${lang === 'fa' ? 'کشف علمی:' : 'Scientific Discovery:'}</strong> ${bt(s.applications_detail.scientific_discovery)}</p>
            </div>
          </div>
        </section>

        <section class="atlas-entry-row">
          <h2 style="margin:0 0 12px; color:var(--void-primary);">L. ${lang === 'fa' ? 'مسیرهای پژوهشی آینده، مخازن کد و منابع' : 'Future Research, Open Source & Verified Sources'}</h2>
          <div class="void-grid-2">
            <div>
              <p><strong>${lang === 'fa' ? 'مسائل حل‌نشده و پرسش‌های باز:' : 'Unsolved Problems & Open Questions:'}</strong></p>
              <ul>${[...s.future_research.unsolved_problems, ...s.future_research.open_questions].map((x) => `<li>${bt(x)}</li>`).join('')}</ul>
              <p><strong>${lang === 'fa' ? 'بهبودهای بالقوه و فرصت‌ها:' : 'Potential Improvements & Opportunities:'}</strong></p>
              <ul>${[...s.future_research.potential_improvements, ...s.future_research.research_opportunities].map((x) => `<li>${bt(x)}</li>`).join('')}</ul>
            </div>
            <div>
              <p><strong>${lang === 'fa' ? 'پیاده‌سازی‌های متن‌باز:' : 'Open-Source Implementations:'}</strong></p>
              <ul>${model.open_source_repos.map((r) => `<li><a href="${escHtml(r.url)}" target="_blank" rel="noopener noreferrer">${escHtml(r.name)}</a> <span class="mono-num">(${escHtml(r.license)})</span></li>`).join('')}</ul>
              <p><strong>${lang === 'fa' ? 'منابع معتبر:' : 'Verified Sources:'}</strong></p>
              <ul>${model.sources.map((src) => `<li><a href="${escHtml(src.url)}" target="_blank" rel="noopener noreferrer">${escHtml(src.title)}</a> ${src.doi ? `<span class="mono-num">DOI:${escHtml(src.doi)}</span>` : ''}</li>`).join('')}</ul>
            </div>
          </div>
        </section>
      </div>
    </div>
  `;
}
