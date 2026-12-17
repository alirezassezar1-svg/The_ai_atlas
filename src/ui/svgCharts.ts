import { LabSimulationResult } from '../data/labSimulators';
import { ArchEdge, ArchNode, GraphEdge, GraphNode, Language, ModelRecord } from '../types/atlas';
import { escHtml } from './i18n';

export function renderArchitectureDagSvg(
  nodes: ArchNode[],
  edges: ArchEdge[],
  lang: Language,
): string {
  const stageColors: Record<ArchNode['stage'], string> = {
    input: '#6EE7B7',
    processing: '#8FD8FF',
    attention: '#C4B5FD',
    memory: '#FCD34D',
    output: '#5EEAD4',
  };
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));

  const edgesSvg = edges
    .map((e) => {
      const a = nodeMap.get(e.from);
      const b = nodeMap.get(e.to);
      if (!a || !b) return '';
      const mx = (a.x + b.x) / 2;
      const my = (a.y + b.y) / 2 - 12;
      return `
        <path d="M ${a.x} ${a.y} Q ${mx} ${my} ${b.x} ${b.y}" fill="none" stroke="var(--void-primary)" stroke-opacity="0.55" stroke-width="1.75" marker-end="url(#arch-arrow)" />
        ${e.label ? `<text x="${mx}" y="${my}" text-anchor="middle" fill="var(--void-muted)" font-size="10" font-family="var(--font-mono)">${escHtml(e.label)}</text>` : ''}
      `;
    })
    .join('');

  const nodesSvg = nodes
    .map((n) => {
      const label = lang === 'fa' ? n.label_fa : n.label_en;
      const col = stageColors[n.stage];
      return `
        <g transform="translate(${n.x}, ${n.y})">
          <rect x="-66" y="-22" width="132" height="44" rx="6" fill="var(--void-surface)" stroke="${col}" stroke-width="1.4" />
          <circle cx="-52" cy="-10" r="3" fill="${col}" />
          <text x="0" y="4" text-anchor="middle" fill="var(--void-text)" font-size="11.5" font-weight="600">${escHtml(label)}</text>
        </g>
      `;
    })
    .join('');

  return `
    <div class="svg-stage-wrap" style="padding: 8px;">
      <svg viewBox="0 0 740 250" width="100%" height="auto" role="img" aria-label="Architecture Computational Graph">
        <defs>
          <marker id="arch-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--void-primary)" />
          </marker>
        </defs>
        ${edgesSvg}
        ${nodesSvg}
      </svg>
    </div>
  `;
}

export function renderLabSimulationSvg(res: LabSimulationResult): string {
  if (res.kind === 'line' && res.series) {
    const allPts = res.series.flatMap((s) => s.points);
    const minX = Math.min(...allPts.map((p) => p.x));
    const maxX = Math.max(...allPts.map((p) => p.x));
    const minY = Math.min(...allPts.map((p) => p.y));
    const maxY = Math.max(...allPts.map((p) => p.y));
    const padX = 48;
    const padY = 26;
    const w = 640;
    const h = 260;
    const mapX = (x: number) => padX + ((x - minX) / Math.max(1e-6, maxX - minX)) * (w - padX * 1.4);
    const mapY = (y: number) => h - padY - ((y - minY) / Math.max(1e-6, maxY - minY)) * (h - padY * 2);

    const paths = res.series
      .map((s) => {
        const d = s.points
          .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${mapX(p.x).toFixed(1)} ${mapY(p.y).toFixed(1)}`)
          .join(' ');
        return `<path d="${d}" fill="none" stroke="${s.color}" stroke-width="2.2" />`;
      })
      .join('');

    const legend = res.series
      .map(
        (s, i) => `
        <g transform="translate(${padX + i * 165}, 16)">
          <line x1="0" y1="0" x2="18" y2="0" stroke="${s.color}" stroke-width="2.5" />
          <text x="24" y="4" fill="var(--void-text)" font-size="11">${escHtml(s.name)}</text>
        </g>`,
      )
      .join('');

    return `
      <svg viewBox="0 0 ${w} ${h}" width="100%" height="auto">
        <line x1="${padX}" y1="${h - padY}" x2="${w - 20}" y2="${h - padY}" stroke="var(--void-border-strong)" />
        <line x1="${padX}" y1="${padY}" x2="${padX}" y2="${h - padY}" stroke="var(--void-border-strong)" />
        <text x="${padX - 6}" y="${padY + 6}" text-anchor="end" fill="var(--void-muted)" font-size="10" font-family="var(--font-mono)">${maxY.toFixed(2)}</text>
        <text x="${padX - 6}" y="${h - padY}" text-anchor="end" fill="var(--void-muted)" font-size="10" font-family="var(--font-mono)">${minY.toFixed(2)}</text>
        ${paths}
        ${legend}
      </svg>
    `;
  }

  if (res.kind === 'heatmap' && res.heatmap) {
    const { labels, matrix } = res.heatmap;
    const n = labels.length;
    const cell = 42;
    const offset = 90;
    const size = offset + n * cell + 30;
    const cells = matrix
      .map((row, r) =>
        row
          .map((val, c) => {
            const alpha = Math.max(0.08, Math.min(0.95, val));
            return `
              <rect x="${offset + c * cell}" y="${42 + r * cell}" width="${cell - 3}" height="${cell - 3}" rx="4"
                fill="rgba(143, 216, 255, ${alpha.toFixed(2)})" stroke="var(--void-border)" />
              <text x="${offset + c * cell + (cell - 3) / 2}" y="${42 + r * cell + cell / 2 + 2}"
                text-anchor="middle" fill="${val > 0.55 ? '#04070B' : 'var(--void-text)'}" font-size="10" font-family="var(--font-mono)">${val.toFixed(2)}</text>
            `;
          })
          .join(''),
      )
      .join('');

    const rowLabels = labels
      .map(
        (l, i) => `
        <text x="${offset - 10}" y="${42 + i * cell + cell / 2 + 2}" text-anchor="end" fill="var(--void-text)" font-size="11">${escHtml(l)}</text>
        <text x="${offset + i * cell + cell / 2}" y="28" text-anchor="middle" fill="var(--void-primary)" font-size="11">${escHtml(l)}</text>`,
      )
      .join('');

    return `<svg viewBox="0 0 ${size} ${size - 30}" width="100%" style="max-width:420px;margin-inline:auto;display:block">${rowLabels}${cells}</svg>`;
  }

  if (res.kind === 'grid' && res.grid) {
    const { rows, cols, walls, path, visited } = res.grid;
    const visitedSet = new Set(visited.map(([r, c]) => `${r},${c}`));
    const pathSet = new Set(path.map(([r, c]) => `${r},${c}`));
    const cell = 34;
    const pad = 16;
    const w = cols * cell + pad * 2;
    const h = rows * cell + pad * 2;
    let cells = '';
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const k = `${r},${c}`;
        const isStart = r === 0 && c === 0;
        const isGoal = r === rows - 1 && c === cols - 1;
        let fill = 'var(--void-surface-subtle)';
        if (walls[r][c] === 1) fill = 'var(--void-muted)';
        else if (isStart) fill = '#4ADE80';
        else if (isGoal) fill = '#FBBF24';
        else if (pathSet.has(k)) fill = 'var(--void-primary)';
        else if (visitedSet.has(k)) fill = 'rgba(143, 216, 255, 0.2)';
        cells += `<rect x="${pad + c * cell}" y="${pad + r * cell}" width="${cell - 3}" height="${cell - 3}" rx="3" fill="${fill}" stroke="var(--void-border)" />`;
      }
    }
    return `<svg viewBox="0 0 ${w} ${h}" width="100%" style="max-width:520px;margin-inline:auto;display:block">${cells}</svg>`;
  }

  if (res.kind === 'scatter' && res.points) {
    const colors = ['#8FD8FF', '#4ADE80', '#C4B5FD', '#FCD34D', '#5EEAD4', '#F9A8D4'];
    const w = 520;
    const h = 260;
    const dots = res.points
      .map((p) => {
        const cx = 30 + p.x * (w - 60);
        const cy = h - 25 - p.y * (h - 50);
        const col = p.cluster === 9 ? '#FB7185' : colors[p.cluster % colors.length];
        if (p.isCentroid) {
          return `<polygon points="${cx},${cy - 8} ${cx + 8},${cy + 6} ${cx - 8},${cy + 6}" fill="${col}" stroke="#fff" stroke-width="1.5" />`;
        }
        return `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="5" fill="${col}" fill-opacity="0.85" />`;
      })
      .join('');
    return `<svg viewBox="0 0 ${w} ${h}" width="100%" height="auto">${dots}</svg>`;
  }

  if (res.kind === 'bars' && res.bars) {
    const w = 580;
    const h = 240;
    const maxV = Math.max(...res.bars.map((b) => b.value), 1);
    const bw = (w - 80) / res.bars.length;
    const barsSvg = res.bars
      .map((b, i) => {
        const bh = (b.value / maxV) * 155;
        const x = 45 + i * bw;
        const y = 185 - bh;
        return `
          <rect x="${x + 8}" y="${y}" width="${Math.max(16, bw - 16)}" height="${bh}" rx="3" fill="var(--void-primary)" fill-opacity="0.82" />
          <text x="${x + bw / 2}" y="${y - 6}" text-anchor="middle" fill="var(--void-text)" font-size="11" font-family="var(--font-mono)">${b.value}%</text>
          <text x="${x + bw / 2}" y="208" text-anchor="middle" fill="var(--void-muted)" font-size="11">${escHtml(b.label)}</text>
        `;
      })
      .join('');
    return `<svg viewBox="0 0 ${w} ${h}" width="100%" height="auto">${barsSvg}</svg>`;
  }

  return '';
}

export function renderComparisonRadarSvg(
  models: ModelRecord[],
  axes: { key: keyof ModelRecord['comparison_metrics']; label: string }[],
  lang: Language,
): string {
  const size = 440;
  const cx = size / 2;
  const cy = size / 2;
  const rMax = 152;
  const palette = ['#8FD8FF', '#4ADE80', '#C4B5FD', '#FBBF24'];

  const rings = [0.25, 0.5, 0.75, 1]
    .map((frac) => {
      const pts = axes
        .map((_, idx) => {
          const ang = -Math.PI / 2 + (idx / axes.length) * Math.PI * 2;
          return `${(cx + Math.cos(ang) * rMax * frac).toFixed(1)},${(cy + Math.sin(ang) * rMax * frac).toFixed(1)}`;
        })
        .join(' ');
      return `<polygon points="${pts}" fill="none" stroke="var(--void-border)" stroke-dasharray="3 3" />`;
    })
    .join('');

  const spokes = axes
    .map((ax, idx) => {
      const ang = -Math.PI / 2 + (idx / axes.length) * Math.PI * 2;
      const x2 = cx + Math.cos(ang) * rMax;
      const y2 = cy + Math.sin(ang) * rMax;
      const lx = cx + Math.cos(ang) * (rMax + 24);
      const ly = cy + Math.sin(ang) * (rMax + 24);
      return `
        <line x1="${cx}" y1="${cy}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="var(--void-border)" />
        <text x="${lx.toFixed(1)}" y="${(ly + 4).toFixed(1)}" text-anchor="middle" fill="var(--void-text)" font-size="10.5">${escHtml(ax.label)}</text>
      `;
    })
    .join('');

  const polygons = models
    .map((m, mIdx) => {
      const col = palette[mIdx % palette.length];
      const pts = axes
        .map((ax, idx) => {
          const metric: any = m.comparison_metrics[ax.key];
          const val = typeof metric?.normalizedScore === 'number' ? metric.normalizedScore : (metric?.value ?? 50);
          const frac = Math.max(0.08, Math.min(1, val / 100));
          const ang = -Math.PI / 2 + (idx / axes.length) * Math.PI * 2;
          return `${(cx + Math.cos(ang) * rMax * frac).toFixed(1)},${(cy + Math.sin(ang) * rMax * frac).toFixed(1)}`;
        })
        .join(' ');
      return `<polygon points="${pts}" fill="${col}" fill-opacity="0.16" stroke="${col}" stroke-width="2" />`;
    })
    .join('');

  const legend = models
    .map(
      (m, i) => `
      <span class="void-meta-line" style="display:inline-flex;margin-inline-end:16px">
        <span style="display:inline-block;width:12px;height:3px;background:${palette[i % palette.length]}"></span>
        <strong style="color:var(--void-text)">${escHtml(lang === 'fa' ? m.name_fa : m.acronym || m.name_en)}</strong>
      </span>`,
    )
    .join('');

  return `
    <div>
      <div style="margin-bottom:10px">${legend}</div>
      <svg viewBox="0 0 ${size} ${size}" width="100%" style="max-width:460px;display:block;margin-inline:auto">
        ${rings}
        ${spokes}
        ${polygons}
      </svg>
    </div>
  `;
}

export function computeKnowledgeGraphLayout(
  nodes: GraphNode[],
  edges: GraphEdge[],
  mode: 'force' | 'hierarchical',
): Map<string, { x: number; y: number }> {
  const pos = new Map<string, { x: number; y: number }>();
  const W = 900;
  const H = 540;

  if (mode === 'hierarchical') {
    const tiers: Record<GraphNode['nodeType'], number> = {
      Paper: 0,
      Researcher: 0,
      Institution: 0,
      Model: 1,
      Algorithm: 2,
      MathConcept: 2,
      Dataset: 3,
      Benchmark: 3,
      Hardware: 3,
      Application: 4,
      ResearchProblem: 4,
    };
    const buckets = new Map<number, GraphNode[]>();
    nodes.forEach((n) => {
      const t = tiers[n.nodeType] ?? 2;
      const arr = buckets.get(t) ?? [];
      arr.push(n);
      buckets.set(t, arr);
    });
    buckets.forEach((list, tier) => {
      const y = 70 + tier * 105;
      list.forEach((n, idx) => {
        const x = ((idx + 1) / (list.length + 1)) * (W - 80) + 40;
        pos.set(n.id, { x, y });
      });
    });
    return pos;
  }

  // Deterministic circular initialization + Fruchterman-Reingold force iterations
  nodes.forEach((n, i) => {
    const ang = (i / Math.max(1, nodes.length)) * Math.PI * 2;
    const rad = 170 + (i % 3) * 45;
    pos.set(n.id, { x: W / 2 + Math.cos(ang) * rad, y: H / 2 + Math.sin(ang) * rad * 0.72 });
  });

  const disp = new Map<string, { dx: number; dy: number }>();
  const k = 120;
  for (let iter = 0; iter < 55; iter++) {
    nodes.forEach((n) => disp.set(n.id, { dx: 0, dy: 0 }));
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const u = nodes[i];
        const v = nodes[j];
        const pu = pos.get(u.id)!;
        const pv = pos.get(v.id)!;
        const dx = pu.x - pv.x;
        const dy = pu.y - pv.y;
        const dist = Math.max(18, Math.hypot(dx, dy));
        const rep = (k * k) / dist;
        const ux = (dx / dist) * rep * 0.35;
        const uy = (dy / dist) * rep * 0.35;
        disp.get(u.id)!.dx += ux;
        disp.get(u.id)!.dy += uy;
        disp.get(v.id)!.dx -= ux;
        disp.get(v.id)!.dy -= uy;
      }
    }
    edges.forEach((e) => {
      const pu = pos.get(e.source);
      const pv = pos.get(e.target);
      if (!pu || !pv) return;
      const dx = pu.x - pv.x;
      const dy = pu.y - pv.y;
      const dist = Math.max(12, Math.hypot(dx, dy));
      const attr = (dist * dist) / (k * 2.2);
      const ax = (dx / dist) * attr * 0.45;
      const ay = (dy / dist) * attr * 0.45;
      disp.get(e.source)!.dx -= ax;
      disp.get(e.source)!.dy -= ay;
      disp.get(e.target)!.dx += ax;
      disp.get(e.target)!.dy += ay;
    });

    const temp = Math.max(2, 18 * (1 - iter / 55));
    nodes.forEach((n) => {
      const p = pos.get(n.id)!;
      const d = disp.get(n.id)!;
      // Gentle center gravity
      d.dx += (W / 2 - p.x) * 0.04;
      d.dy += (H / 2 - p.y) * 0.04;
      const mag = Math.max(1, Math.hypot(d.dx, d.dy));
      p.x = Math.max(68, Math.min(W - 68, p.x + (d.dx / mag) * Math.min(mag, temp)));
      p.y = Math.max(46, Math.min(H - 46, p.y + (d.dy / mag) * Math.min(mag, temp)));
    });
  }

  return pos;
}
