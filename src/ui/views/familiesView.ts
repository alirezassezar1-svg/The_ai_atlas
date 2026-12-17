import { FamilyRecord } from '../../types/atlas';
import { escHtml } from '../i18n';
import { AtlasViewContext } from './viewContext';

const CLUSTER_LABELS: Record<FamilyRecord['domainCluster'], { en: string; fa: string }> = {
  foundations: { en: 'I. Foundations & Classical Learning', fa: '۱. مبانی و یادگیری کلاسیک' },
  learning_paradigms: { en: 'II. Learning Paradigms & Adaptation', fa: '۲. پارادایم‌های یادگیری و تطبیق' },
  neural_architectures: { en: 'III. Core Neural & Sequence Architectures', fa: '۳. معماری‌های عصبی و توالی' },
  generative_language: { en: 'IV. Generative & Language Intelligence', fa: '۴. هوش مولد و مدل‌های زبانی' },
  multimodal_perception: { en: 'V. Multimodal, Vision, Speech & Graph Perception', fa: '۵. ادراک چندوجهی، بینایی، صوت و گراف' },
  reasoning_symbolic_cognitive: { en: 'VI. Symbolic, Cognitive & Memory Systems', fa: '۶. سامانه‌های نمادین، شناختی و حافظه' },
  probabilistic_causal: { en: 'VII. Temporal, Causal & Probabilistic Models', fa: '۷. مدل‌های زمانی، علّی و احتمالاتی' },
  agents_optimization: { en: 'VIII. Search, Optimization, Agents & Retrieval', fa: '۸. بهینه‌سازی، عامل‌ها و بازیابی' },
  scientific_physical: { en: 'IX. Physics-Informed & Scientific Discovery', fa: '۹. هوش مصنوعی فیزیک‌محور و علمی' },
  safety_trust_neuro: { en: 'X. Safety, XAI, Robustness & Neuromorphic', fa: '۱۰. ایمنی، توضیح‌پذیری و نورومورفیک' },
};

export function renderFamiliesView(
  ctx: AtlasViewContext,
  filter: { cluster: string; query: string },
): string {
  const { lang, families, models } = ctx;
  const q = filter.query.trim().toLowerCase();
  const familyMap = new Map(families.map((f) => [f.id, f]));

  const filtered = families.filter((f) => {
    if (filter.cluster !== 'all' && f.domainCluster !== filter.cluster) return false;
    if (q) {
      const hay = `${f.name_en} ${f.name_fa} ${f.description_en} ${f.description_fa} ${f.subfamilies.map((s) => `${s.en} ${s.fa}`).join(' ')}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const clusters = Object.keys(CLUSTER_LABELS) as FamilyRecord['domainCluster'][];

  return `
    <div class="atlas-container atlas-surface-panel" style="margin-block:16px;">
      <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:flex-end; gap:14px; margin-bottom:20px;">
        <div>
          <div class="void-meta-line"><span class="mono-num">TAXONOMY REGISTRY · ${families.length} FAMILIES</span></div>
          <h1 class="void-type-3d-sub" style="margin:4px 0 0;">
            ${lang === 'fa' ? 'رده‌بندی ۷۰+ خانواده علمی مدل‌های هوش مصنوعی' : 'Universal Model Families Taxonomy (70+ Families)'}
          </h1>
        </div>
        <button type="button" class="void-btn void-btn-primary" id="toggle-add-family-form">
          + ${lang === 'fa' ? 'افزودن خانواده جدید' : 'Add Model Family'}
        </button>
      </div>

      <!-- ADD FAMILY FORM -->
      <form id="add-family-form" class="void-glass-plane" style="display:none; padding:18px; margin-bottom:20px;">
        <h3 style="margin:0 0 12px; color:var(--void-primary);">
          ${lang === 'fa' ? 'ثبت خانواده علمی جدید (ساختار سلسله‌مراتبی)' : 'Register New Scientific Model Family'}
        </h3>
        <div class="void-grid-2" style="gap:12px;">
          <div>
            <label style="font-size:0.8rem;color:var(--void-muted)">English Name *</label>
            <input class="void-input" name="name_en" required placeholder="e.g. Liquid Neural Networks" />
          </div>
          <div>
            <label style="font-size:0.8rem;color:var(--void-muted)">نام فارسی *</label>
            <input class="void-input" name="name_fa" required placeholder="مثلاً شبکه‌های عصبی مایع" />
          </div>
          <div>
            <label style="font-size:0.8rem;color:var(--void-muted)">Domain Cluster</label>
            <select class="void-select" name="domainCluster">
              ${clusters.map((c) => `<option value="${c}">${escHtml(lang === 'fa' ? CLUSTER_LABELS[c].fa : CLUSTER_LABELS[c].en)}</option>`).join('')}
            </select>
          </div>
          <div>
            <label style="font-size:0.8rem;color:var(--void-muted)">Parent Family</label>
            <select class="void-select" name="parent_id">
              <option value="">None (Root Family)</option>
              ${families.map((f) => `<option value="${escHtml(f.id)}">${escHtml(lang === 'fa' ? f.name_fa : f.name_en)}</option>`).join('')}
            </select>
          </div>
          <div>
            <label style="font-size:0.8rem;color:var(--void-muted)">Description (EN) *</label>
            <textarea class="void-textarea" name="description_en" rows="2" required></textarea>
          </div>
          <div>
            <label style="font-size:0.8rem;color:var(--void-muted)">توضیح علمی (فارسی) *</label>
            <textarea class="void-textarea" name="description_fa" rows="2" required></textarea>
          </div>
        </div>
        <div style="margin-top:12px; display:flex; gap:10px;">
          <button type="submit" class="void-btn void-btn-primary">${lang === 'fa' ? 'ثبت خانواده' : 'Save Family'}</button>
          <button type="button" class="void-btn" id="cancel-add-family-form">${lang === 'fa' ? 'انصراف' : 'Cancel'}</button>
        </div>
      </form>

      <!-- FILTERS -->
      <div class="void-filter-bar" style="margin-bottom:22px;">
        <input type="search" id="families-filter-query" class="void-input" value="${escHtml(filter.query)}"
          placeholder="${lang === 'fa' ? 'جست‌وجوی خانواده یا زیرخانواده...' : 'Search family or subfamily...'}" />
        <select id="families-filter-cluster" class="void-select">
          <option value="all">${lang === 'fa' ? 'همه ۱۰ خوشه علمی' : 'All 10 Domain Clusters'}</option>
          ${clusters.map((c) => `<option value="${c}" ${filter.cluster === c ? 'selected' : ''}>${escHtml(lang === 'fa' ? CLUSTER_LABELS[c].fa : CLUSTER_LABELS[c].en)}</option>`).join('')}
        </select>
      </div>

      ${clusters
        .map((clusterKey) => {
          const items = filtered.filter((f) => f.domainCluster === clusterKey);
          if (items.length === 0) return '';
          return `
            <section style="margin-bottom:28px;">
              <h2 style="margin:0 0 12px; font-size:1.18rem; color:var(--void-primary); border-bottom:1px solid var(--void-border); padding-bottom:8px;">
                ${escHtml(lang === 'fa' ? CLUSTER_LABELS[clusterKey].fa : CLUSTER_LABELS[clusterKey].en)}
                <span class="mono-num" style="font-size:0.82rem; color:var(--void-muted);">(${items.length})</span>
              </h2>
              <div class="void-grid-auto">
                ${items
                  .map((f) => {
                    const parents = f.parent_ids.map((pid) => familyMap.get(pid)).filter(Boolean) as FamilyRecord[];
                    const linkedModels = models.filter((m) => m.family_id === f.id);
                    return `
                      <article class="atlas-entry-row" style="border:1px solid var(--void-border); border-radius:var(--radius-md); border-inline-start: 3px solid ${escHtml(f.colorHex)};">
                        <div class="void-meta-line" style="margin-bottom:4px;">
                          <span class="mono-num" style="color:var(--void-primary);">#${String(f.indexNumber).padStart(2, '0')}</span>
                          ${parents.length ? `<span>← ${escHtml(parents.map((p) => (lang === 'fa' ? p.name_fa : p.name_en)).join(', '))}</span>` : ''}
                        </div>
                        <h3 style="margin:0 0 6px; font-size:1.08rem;">${escHtml(lang === 'fa' ? f.name_fa : f.name_en)}</h3>
                        <p style="margin:0 0 10px; font-size:0.88rem; color:var(--void-muted);">
                          ${escHtml(lang === 'fa' ? f.description_fa : f.description_en)}
                        </p>
                        <div class="void-meta-line" style="margin-bottom:8px;">
                          <span><strong>${lang === 'fa' ? 'زیرخانواده‌ها:' : 'Subfamilies:'}</strong>
                            ${escHtml(f.subfamilies.map((s) => (lang === 'fa' ? s.fa : s.en)).join(' · '))}
                          </span>
                        </div>
                        ${linkedModels.length
                          ? `<div style="display:flex; flex-wrap:wrap; gap:6px; margin-top:8px;">
                              ${linkedModels
                                .map(
                                  (m) => `<button type="button" class="void-btn" data-open-dossier="${escHtml(m.id)}">${escHtml(m.acronym)}</button>`,
                                )
                                .join('')}
                            </div>`
                          : ''}
                      </article>`;
                  })
                  .join('')}
              </div>
            </section>`;
        })
        .join('')}
    </div>
  `;
}
