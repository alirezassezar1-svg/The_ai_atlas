import { GraphEdge, GraphNode, RelationType } from '../../types/atlas';
import { escHtml } from '../i18n';
import { computeKnowledgeGraphLayout } from '../svgCharts';
import { AtlasViewContext } from './viewContext';

export interface GraphUiState {
  layout: 'force' | 'hierarchical';
  nodeType: string;
  relationType: string;
  maxYear: number;
  focusedNodeId: string;
  hops: 'all' | '1' | '2';
  zoom: number;
  panX: number;
  panY: number;
}

export function buildKnowledgeGraphData(ctx: AtlasViewContext): { nodes: GraphNode[]; edges: GraphEdge[] } {
  const nodes: GraphNode[] = [];
  ctx.models.forEach((m) =>
    nodes.push({
      id: m.id,
      label_en: m.acronym || m.name_en,
      label_fa: m.name_fa,
      nodeType: 'Model',
      year: m.first_publication_year,
      domain: m.research_domain.en,
      color: '#8FD8FF',
      refId: m.id,
    }),
  );
  ctx.researchers.forEach((r) =>
    nodes.push({
      id: r.id,
      label_en: r.name_en,
      label_fa: r.name_fa,
      nodeType: 'Researcher',
      color: '#6EE7B7',
      refId: r.id,
    }),
  );
  ctx.papers.forEach((p) =>
    nodes.push({
      id: p.id,
      label_en: p.name_en.slice(0, 28) + (p.name_en.length > 28 ? '…' : ''),
      label_fa: p.name_fa.slice(0, 28) + (p.name_fa.length > 28 ? '…' : ''),
      nodeType: 'Paper',
      year: p.year,
      color: '#C4B5FD',
      refId: p.id,
    }),
  );

  const edgeTargetSet = new Set(ctx.edges.flatMap((e) => [e.source, e.target]));
  ctx.algorithms.forEach((a) => {
    if (edgeTargetSet.has(a.id)) {
      nodes.push({
        id: a.id,
        label_en: a.name_en,
        label_fa: a.name_fa,
        nodeType: 'Algorithm',
        color: '#FCD34D',
        refId: a.id,
      });
    }
  });
  ctx.gaps.forEach((g) => {
    nodes.push({
      id: g.id,
      label_en: g.canonical_name.slice(0, 26) + '…',
      label_fa: g.name_fa.slice(0, 26) + '…',
      nodeType: 'ResearchProblem',
      color: '#FB7185',
      refId: g.id,
    });
  });
  return { nodes, edges: ctx.edges };
}

export function renderKnowledgeGraphView(ctx: AtlasViewContext, gs: GraphUiState): string {
  const { lang } = ctx;
  const { nodes: allNodes, edges: allEdges } = buildKnowledgeGraphData(ctx);

  let nodes = allNodes.filter((n) => {
    if (gs.nodeType !== 'all' && n.nodeType !== gs.nodeType && n.id !== gs.focusedNodeId) return false;
    if (n.year && n.year > gs.maxYear) return false;
    return true;
  });

  if (gs.hops !== 'all' && gs.focusedNodeId) {
    const maxD = gs.hops === '1' ? 1 : 2;
    const adj = new Map<string, string[]>();
    allEdges.forEach((e) => {
      if (gs.relationType !== 'all' && e.relation !== gs.relationType) return;
      adj.set(e.source, [...(adj.get(e.source) ?? []), e.target]);
      adj.set(e.target, [...(adj.get(e.target) ?? []), e.source]);
    });
    const dist = new Map<string, number>([[gs.focusedNodeId, 0]]);
    const queue = [gs.focusedNodeId];
    while (queue.length) {
      const cur = queue.shift()!;
      const d = dist.get(cur)!;
      if (d >= maxD) continue;
      for (const nxt of adj.get(cur) ?? []) {
        if (!dist.has(nxt)) {
          dist.set(nxt, d + 1);
          queue.push(nxt);
        }
      }
    }
    nodes = nodes.filter((n) => dist.has(n.id));
  }

  const nodeIdSet = new Set(nodes.map((n) => n.id));
  const edges = allEdges.filter((e) => {
    if (!nodeIdSet.has(e.source) || !nodeIdSet.has(e.target)) return false;
    if (gs.relationType !== 'all' && e.relation !== gs.relationType) return false;
    return true;
  });

  const positions = computeKnowledgeGraphLayout(nodes, edges, gs.layout);
  const focusedNode = allNodes.find((n) => n.id === gs.focusedNodeId) ?? nodes[0];
  const nodeMap = new Map(allNodes.map((n) => [n.id, n]));

  const edgesSvg = edges
    .map((e) => {
      const p1 = positions.get(e.source);
      const p2 = positions.get(e.target);
      if (!p1 || !p2) return '';
      const active = e.source === gs.focusedNodeId || e.target === gs.focusedNodeId;
      const mx = (p1.x + p2.x) / 2;
      const my = (p1.y + p2.y) / 2;
      return `
        <line x1="${p1.x.toFixed(1)}" y1="${p1.y.toFixed(1)}" x2="${p2.x.toFixed(1)}" y2="${p2.y.toFixed(1)}"
          stroke="${active ? 'var(--void-primary)' : 'var(--void-border-strong)'}"
          stroke-opacity="${active ? '0.9' : '0.45'}"
          stroke-width="${active ? '2.2' : '1.1'}" />
        ${active ? `<text x="${mx.toFixed(1)}" y="${(my - 4).toFixed(1)}" text-anchor="middle" fill="var(--void-secondary)" font-size="9.5" font-family="var(--font-mono)">${escHtml(e.relation)}</text>` : ''}
      `;
    })
    .join('');

  const nodesSvg = nodes
    .map((n) => {
      const p = positions.get(n.id);
      if (!p) return '';
      const isFocused = n.id === gs.focusedNodeId;
      const lbl = lang === 'fa' ? n.label_fa : n.label_en;
      const r = isFocused ? 13 : n.nodeType === 'Model' ? 10 : 7.5;
      return `
        <g transform="translate(${p.x.toFixed(1)}, ${p.y.toFixed(1)})" style="cursor:pointer;" data-graph-node="${escHtml(n.id)}">
          ${isFocused ? `<circle r="${r + 7}" fill="none" stroke="${n.color}" stroke-dasharray="3 2" stroke-width="1.5" />` : ''}
          <circle r="${r}" fill="${n.color}" fill-opacity="${isFocused ? 1 : 0.84}" stroke="var(--void-bg)" stroke-width="1.5" />
          <text y="${r + 13}" text-anchor="middle" fill="var(--void-text)" font-size="10.5" font-weight="${isFocused ? '700' : '500'}">${escHtml(lbl)}</text>
        </g>
      `;
    })
    .join('');

  const focusedEdges = focusedNode
    ? allEdges.filter((e) => e.source === focusedNode.id || e.target === focusedNode.id)
    : [];

  const relationTypes: RelationType[] = [
    'Invented By', 'Introduced In', 'Uses', 'Derived From', 'Competes With',
    'Based On', 'Extends', 'Related To', 'Evaluated On', 'Implemented In', 'Depends On',
  ];

  return `
    <div class="atlas-container atlas-surface-panel" style="margin-block:16px;">
      <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:flex-end; gap:12px; margin-bottom:18px;">
        <div>
          <div class="void-meta-line"><span class="mono-num">MULTI-LAYER SEMANTIC GRAPH · ${nodes.length} NODES · ${edges.length} EDGES</span></div>
          <h1 class="void-type-3d-sub" style="margin:4px 0 0;">
            ${lang === 'fa' ? 'گراف دانش چندلایه هوش مصنوعی' : 'Interactive Knowledge Graph'}
          </h1>
        </div>
        <div style="display:flex; flex-wrap:wrap; gap:8px;">
          <button type="button" class="void-btn ${gs.layout === 'force' ? 'void-btn-primary' : ''}" data-graph-layout="force">
            ${lang === 'fa' ? 'چیدمان نیرو-محور' : 'Force-Directed'}
          </button>
          <button type="button" class="void-btn ${gs.layout === 'hierarchical' ? 'void-btn-primary' : ''}" data-graph-layout="hierarchical">
            ${lang === 'fa' ? 'چیدمان سلسله‌مراتبی' : 'Hierarchical'}
          </button>
        </div>
      </div>

      <!-- GRAPH CONTROLS BAR -->
      <div class="void-filter-bar" style="margin-bottom:16px;">
        <select id="graph-filter-nodetype" class="void-select">
          <option value="all">${lang === 'fa' ? 'همه انواع گره‌ها' : 'All Node Types'}</option>
          <option value="Model" ${gs.nodeType === 'Model' ? 'selected' : ''}>Model</option>
          <option value="Researcher" ${gs.nodeType === 'Researcher' ? 'selected' : ''}>Researcher</option>
          <option value="Paper" ${gs.nodeType === 'Paper' ? 'selected' : ''}>Paper</option>
          <option value="Algorithm" ${gs.nodeType === 'Algorithm' ? 'selected' : ''}>Algorithm</option>
          <option value="ResearchProblem" ${gs.nodeType === 'ResearchProblem' ? 'selected' : ''}>ResearchProblem</option>
        </select>

        <select id="graph-filter-rel" class="void-select">
          <option value="all">${lang === 'fa' ? 'همه رابطه‌های معنایی' : 'All Relations'}</option>
          ${relationTypes.map((r) => `<option value="${r}" ${gs.relationType === r ? 'selected' : ''}>${r}</option>`).join('')}
        </select>

        <select id="graph-filter-hops" class="void-select">
          <option value="all" ${gs.hops === 'all' ? 'selected' : ''}>${lang === 'fa' ? 'کل گراف' : 'Full Graph'}</option>
          <option value="1" ${gs.hops === '1' ? 'selected' : ''}>${lang === 'fa' ? 'همسایگی ۱-گام' : '1-Hop Neighborhood'}</option>
          <option value="2" ${gs.hops === '2' ? 'selected' : ''}>${lang === 'fa' ? 'همسایگی ۲-گام' : '2-Hop Traversal'}</option>
        </select>

        <div style="display:flex; flex-direction:column; justify-content:center; padding-inline:6px;">
          <label class="mono-num" style="font-size:0.78rem; color:var(--void-muted);">
            ${lang === 'fa' ? 'حداکثر سال:' : 'Up to Year:'} <span id="graph-year-val">${gs.maxYear}</span>
          </label>
          <input type="range" id="graph-filter-year" class="void-range" min="1960" max="2026" step="1" value="${gs.maxYear}" />
        </div>
      </div>

      <div class="void-split-console">
        <aside class="void-glass-plane" style="padding:16px;">
          <div class="void-meta-line" style="margin-bottom:6px;">
            <span>${lang === 'fa' ? 'بازرس گره فعال' : 'Selected Node Inspector'}</span>
          </div>
          ${focusedNode
            ? `
            <h3 style="margin:0 0 6px; color:var(--void-primary);">
              ${escHtml(lang === 'fa' ? focusedNode.label_fa : focusedNode.label_en)}
            </h3>
            <div class="void-meta-line" style="margin-bottom:10px;">
              <span class="mono-num">${escHtml(focusedNode.nodeType)}</span>
              ${focusedNode.year ? `<span class="mono-num">· ${focusedNode.year}</span>` : ''}
            </div>
            ${focusedNode.nodeType === 'Model'
              ? `<button type="button" class="void-btn void-btn-primary" style="width:100%; margin-bottom:12px;" data-open-dossier="${escHtml(focusedNode.id)}">${lang === 'fa' ? 'باز کردن پرونده مدل' : 'Open Model Dossier'}</button>`
              : focusedNode.nodeType === 'Researcher'
                ? `<button type="button" class="void-btn void-btn-primary" style="width:100%; margin-bottom:12px;" data-open-researcher="${escHtml(focusedNode.id)}">${lang === 'fa' ? 'مشاهده نمایه پژوهشگر' : 'View Researcher Profile'}</button>`
                : focusedNode.nodeType === 'Algorithm'
                  ? `<button type="button" class="void-btn void-btn-primary" style="width:100%; margin-bottom:12px;" data-open-alg="${escHtml(focusedNode.id)}">${lang === 'fa' ? 'اجرا در آزمایشگاه' : 'Run in Algorithm Lab'}</button>`
                  : ''}
            <h4 style="margin:8px 0 8px; font-size:0.86rem; color:var(--void-muted);">
              ${lang === 'fa' ? 'روابط معنایی متصل:' : 'Connected Semantic Relations:'} (${focusedEdges.length})
            </h4>
            <div style="display:flex; flex-direction:column; gap:6px; max-height:300px; overflow-y:auto;">
              ${focusedEdges
                .map((e) => {
                  const otherId = e.source === focusedNode.id ? e.target : e.source;
                  const other = nodeMap.get(otherId);
                  const dir = e.source === focusedNode.id ? '->' : '<-';
                  return `
                    <button type="button" class="void-btn" style="justify-content:space-between; font-size:0.78rem; padding:6px 10px;" data-graph-node="${escHtml(otherId)}">
                      <span class="mono-num" style="color:var(--void-primary);">${dir} ${escHtml(e.relation)}</span>
                      <span>${escHtml(other ? (lang === 'fa' ? other.label_fa : other.label_en) : otherId)}</span>
                    </button>`;
                })
                .join('')}
            </div>`
            : `<p style="color:var(--void-muted);">${lang === 'fa' ? 'یک گره را انتخاب کنید' : 'Click any node to inspect relations.'}</p>`}
        </aside>

        <div>
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px; gap:8px; flex-wrap:wrap;">
            <div class="void-meta-line">
              <span style="color:#8FD8FF">● Model</span>
              <span style="color:#6EE7B7">● Researcher</span>
              <span style="color:#C4B5FD">● Paper</span>
              <span style="color:#FCD34D">● Algorithm</span>
              <span style="color:#FB7185">● Research Gap</span>
            </div>
            <div style="display:flex; gap:6px;">
              <button type="button" class="void-btn void-btn-icon" data-graph-zoom="in" aria-label="Zoom in">+</button>
              <button type="button" class="void-btn void-btn-icon" data-graph-zoom="out" aria-label="Zoom out">-</button>
              <button type="button" class="void-btn" data-graph-zoom="reset">${lang === 'fa' ? 'بازنشانی نما' : 'Reset View'}</button>
            </div>
          </div>

          <div class="svg-stage-wrap" id="kg-svg-stage" style="height: clamp(360px, 58vh, 560px);">
            <svg id="kg-svg" viewBox="0 0 900 540" width="100%" height="100%" role="img" aria-label="AI Knowledge Graph">
              <g id="kg-viewport" transform="translate(${gs.panX.toFixed(1)}, ${gs.panY.toFixed(1)}) scale(${gs.zoom.toFixed(2)})">
                ${edgesSvg}
                ${nodesSvg}
              </g>
            </svg>
          </div>
          <p class="mono-num" style="font-size:0.76rem; color:var(--void-muted); margin-top:6px;">
            ${lang === 'fa'
              ? 'برای جابه‌جایی بکشید، برای بزرگ‌نمایی اسکرول کنید یا روی هر گره ضربه بزنید.'
              : 'Drag canvas to pan, scroll or use +/- to zoom, and click/tap any node to traverse relationships.'}
          </p>
        </div>
      </div>
    </div>
  `;
}
