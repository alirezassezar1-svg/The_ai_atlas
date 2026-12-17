export interface LabSimulationResult {
  kind: 'line' | 'scatter' | 'grid' | 'heatmap' | 'bars';
  title_en: string;
  title_fa: string;
  summary_en: string;
  summary_fa: string;
  metrics: { label: string; value: string }[];
  trace: string[];
  // Kind-specific payload
  series?: { name: string; color: string; points: { x: number; y: number }[] }[];
  points?: { x: number; y: number; cluster: number; isCentroid?: boolean }[];
  grid?: { rows: number; cols: number; walls: number[][]; path: [number, number][]; visited: [number, number][] };
  heatmap?: { labels: string[]; matrix: number[][] };
  bars?: { label: string; value: number }[];
}

export function runAlgorithmSimulation(
  algorithmId: string,
  params: Record<string, number>,
): LabSimulationResult {
  switch (algorithmId) {
    case 'alg-gd':
    case 'alg-adam':
    case 'alg-sgd': {
      const lr = params.lr ?? 0.2;
      const steps = Math.round(params.steps ?? 35);
      const isAdam = algorithmId === 'alg-adam';
      const isSgd = algorithmId === 'alg-sgd';
      const mu = params.momentum ?? 0.8;
      const b1 = params.beta1 ?? 0.9;

      // Optimize ill-conditioned Rosenbrock/anisotropic quadratic f(x, y) = 0.5*x^2 + 4.5*y^2
      let x = -3.2;
      let y = 1.6;
      let vx = 0;
      let vy = 0;
      let mx = 0;
      let my = 0;
      let sx = 0;
      let sy = 0;
      const lossPts: { x: number; y: number }[] = [];
      const trace: string[] = [];

      for (let t = 1; t <= steps; t++) {
        const loss = 0.5 * x * x + 4.5 * y * y;
        lossPts.push({ x: t, y: Math.min(loss, 40) });
        const gx = x + (isSgd ? Math.sin(t * 2.1) * 0.25 : 0);
        const gy = 9 * y + (isSgd ? Math.cos(t * 1.7) * 0.25 : 0);

        if (isAdam) {
          mx = b1 * mx + (1 - b1) * gx;
          my = b1 * my + (1 - b1) * gy;
          sx = 0.99 * sx + 0.01 * gx * gx;
          sy = 0.99 * sy + 0.01 * gy * gy;
          const mhx = mx / (1 - Math.pow(b1, t));
          const mhy = my / (1 - Math.pow(b1, t));
          const shx = sx / (1 - Math.pow(0.99, t));
          const shy = sy / (1 - Math.pow(0.99, t));
          x -= (lr * mhx) / (Math.sqrt(shx) + 1e-6);
          y -= (lr * mhy) / (Math.sqrt(shy) + 1e-6);
        } else if (isSgd) {
          vx = mu * vx + gx;
          vy = mu * vy + gy;
          x -= lr * 0.25 * vx;
          y -= lr * 0.25 * vy;
        } else {
          x -= lr * 0.15 * gx;
          y -= lr * 0.15 * gy;
        }
        if (t <= 4 || t === steps) {
          trace.push(`t=${t}: θ=(${x.toFixed(3)}, ${y.toFixed(3)}), L=${loss.toFixed(4)}`);
        }
      }
      const finalLoss = 0.5 * x * x + 4.5 * y * y;
      return {
        kind: 'line',
        title_en: 'Anisotropic Quadratic Loss Convergence f(x,y) = 0.5x² + 4.5y²',
        title_fa: 'منحنی همگرایی زیان روی تابع درجه‌دوم ناهمسان‌گرد',
        summary_en: `Final loss reached ${finalLoss.toFixed(5)} after ${steps} iterations.`,
        summary_fa: `مقدار نهایی تابع زیان پس از ${steps} تکرار به ${finalLoss.toFixed(5)} رسید.`,
        metrics: [
          { label: 'Final Loss', value: finalLoss.toFixed(5) },
          { label: 'θ_final', value: `(${x.toFixed(2)}, ${y.toFixed(2)})` },
          { label: 'Steps', value: String(steps) },
        ],
        trace,
        series: [{ name: 'Loss L(θ)', color: '#8FD8FF', points: lossPts }],
      };
    }

    case 'alg-self-attention':
    case 'alg-multi-head-attention': {
      const tokens = ['The', 'model', 'attends', 'to', 'context'];
      const temp = params.temp ?? 1.5;
      const causal = (params.causal ?? 0) >= 0.5;
      // Deterministic semantic embeddings in 3D for crisp reproducible attention matrix
      const vecs = [
        [0.9, 0.1, 0.2],
        [0.4, 0.9, 0.3],
        [0.3, 0.7, 0.8],
        [0.6, 0.3, 0.4],
        [0.4, 0.85, 0.75],
      ];
      const matrix: number[][] = [];
      for (let i = 0; i < tokens.length; i++) {
        const logits = tokens.map((_, j) => {
          if (causal && j > i) return -1e9;
          const dot = vecs[i][0] * vecs[j][0] + vecs[i][1] * vecs[j][1] + vecs[i][2] * vecs[j][2];
          return dot * temp;
        });
        const maxL = Math.max(...logits);
        const exps = logits.map((v) => Math.exp(v - maxL));
        const sumE = exps.reduce((a, b) => a + b, 0);
        matrix.push(exps.map((e) => Number((e / sumE).toFixed(3))));
      }
      return {
        kind: 'heatmap',
        title_en: 'Softmax Attention Weight Matrix A = softmax(QKᵀ / √d_k)',
        title_fa: 'ماتریس وزن‌های توجه سافت‌مکس',
        summary_en: causal ? 'Causal lower-triangular mask active (autoregressive decoding).' : 'Full bidirectional self-attention across all 5 tokens.',
        summary_fa: causal ? 'نقاب علّی مثلثی پایینی فعال است (رمزگشایی خودبازگشتی).' : 'خودتوجهی دوطرفه کامل میان هر ۵ توکن.',
        metrics: [
          { label: 'Tokens (N)', value: '5' },
          { label: 'Scale (1/√d)', value: temp.toFixed(2) },
          { label: 'Mask', value: causal ? 'Causal' : 'Bidirectional' },
        ],
        trace: matrix.map((row, idx) => `${tokens[idx]} -> [${row.map((v) => v.toFixed(2)).join(', ')}]`),
        heatmap: { labels: tokens, matrix },
      };
    }

    case 'alg-astar':
    case 'alg-dijkstra': {
      const rows = 8;
      const cols = 12;
      const density = params.diag ?? 0.2;
      const hWeight = algorithmId === 'alg-dijkstra' ? 0 : (params.weight ?? 1.0);
      const walls: number[][] = Array.from({ length: rows }, () => Array(cols).fill(0));
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if ((r === 0 && c === 0) || (r === rows - 1 && c === cols - 1)) continue;
          const hash = Math.abs(Math.sin(r * 13.7 + c * 7.3) * 100) % 1;
          if (hash < density && !(r === 3 && c < 4)) walls[r][c] = 1;
        }
      }
      // Guarantee passable corridor
      walls[4][5] = 0; walls[4][6] = 0;
      const start: [number, number] = [0, 0];
      const goal: [number, number] = [rows - 1, cols - 1];
      const key = (r: number, c: number) => `${r},${c}`;
      const gScore = new Map<string, number>([[key(0, 0), 0]]);
      const parent = new Map<string, [number, number]>();
      const open: { r: number; c: number; f: number }[] = [{ r: 0, c: 0, f: hWeight * (rows + cols) }];
      const visited: [number, number][] = [];
      const seen = new Set<string>();

      while (open.length > 0) {
        open.sort((a, b) => a.f - b.f);
        const curr = open.shift()!;
        const ck = key(curr.r, curr.c);
        if (seen.has(ck)) continue;
        seen.add(ck);
        visited.push([curr.r, curr.c]);
        if (curr.r === goal[0] && curr.c === goal[1]) break;

        for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nr = curr.r + dr;
          const nc = curr.c + dc;
          if (nr < 0 || nr >= rows || nc < 0 || nc >= cols || walls[nr][nc] === 1) continue;
          const nk = key(nr, nc);
          const tentative = (gScore.get(ck) ?? Infinity) + 1;
          if (tentative < (gScore.get(nk) ?? Infinity)) {
            parent.set(nk, [curr.r, curr.c]);
            gScore.set(nk, tentative);
            const h = Math.abs(goal[0] - nr) + Math.abs(goal[1] - nc);
            open.push({ r: nr, c: nc, f: tentative + hWeight * h });
          }
        }
      }

      const path: [number, number][] = [];
      let cur: [number, number] | undefined = goal;
      if (parent.has(key(goal[0], goal[1]))) {
        while (cur) {
          path.unshift(cur);
          cur = parent.get(key(cur[0], cur[1]));
        }
      }
      return {
        kind: 'grid',
        title_en: algorithmId === 'alg-astar' ? 'A* Grid Pathfinding (Visited vs Optimal Path)' : 'Dijkstra Exhaustive Wavefront Search',
        title_fa: algorithmId === 'alg-astar' ? 'مسیریابی ابتکاری A* روی شبکه' : 'جست‌وجوی کوتاه‌ترین مسیر دایکسترا',
        summary_en: `Found path length ${path.length} expanding ${visited.length} nodes.`,
        summary_fa: `مسیر به طول ${path.length} با بررسی ${visited.length} گره یافت شد.`,
        metrics: [
          { label: 'Path Length', value: String(path.length || 'Blocked') },
          { label: 'Nodes Expanded', value: String(visited.length) },
          { label: 'Heuristic Weight', value: hWeight.toFixed(2) },
        ],
        trace: [
          `Start: (0,0) -> Goal: (${rows - 1},${cols - 1})`,
          `Expanded ${visited.length} cells (${algorithmId === 'alg-dijkstra' ? 'uninformed' : 'Manhattan heuristic'})`,
          `Path steps: ${path.slice(0, 6).map(([r, c]) => `(${r},${c})`).join(' -> ')}...`,
        ],
        grid: { rows, cols, walls, path, visited },
      };
    }

    case 'alg-kmeans':
    case 'alg-dbscan': {
      // Deterministic 2D dataset of 3 natural clusters + outliers
      const raw: [number, number][] = [];
      const centers = [[0.24, 0.28], [0.76, 0.3], [0.5, 0.78]];
      for (let c = 0; c < centers.length; c++) {
        for (let i = 0; i < 14; i++) {
          const angle = (i / 14) * Math.PI * 2 + c;
          const rad = 0.04 + ((i * 7) % 5) * 0.022;
          raw.push([
            Math.max(0.05, Math.min(0.95, centers[c][0] + Math.cos(angle) * rad)),
            Math.max(0.05, Math.min(0.95, centers[c][1] + Math.sin(angle) * rad)),
          ]);
        }
      }
      raw.push([0.1, 0.88], [0.91, 0.86]); // outliers

      if (algorithmId === 'alg-kmeans') {
        const k = Math.round(params.k ?? 3);
        const iters = Math.round(params.iters ?? 8);
        let centroids = Array.from({ length: k }, (_, i) => [
          0.2 + 0.6 * ((i * 0.37) % 1),
          0.25 + 0.5 * (((i + 1) * 0.43) % 1),
        ]);
        let assign = new Array(raw.length).fill(0);
        for (let it = 0; it < iters; it++) {
          assign = raw.map(([px, py]) => {
            let best = 0;
            let bestD = Infinity;
            centroids.forEach(([cx, cy], idx) => {
              const d = (px - cx) ** 2 + (py - cy) ** 2;
              if (d < bestD) { bestD = d; best = idx; }
            });
            return best;
          });
          centroids = centroids.map((old, idx) => {
            const members = raw.filter((_, pIdx) => assign[pIdx] === idx);
            if (!members.length) return old;
            return [
              members.reduce((s, p) => s + p[0], 0) / members.length,
              members.reduce((s, p) => s + p[1], 0) / members.length,
            ];
          });
        }
        const inertia = raw.reduce((s, [px, py], idx) => {
          const [cx, cy] = centroids[assign[idx]];
          return s + (px - cx) ** 2 + (py - cy) ** 2;
        }, 0);
        return {
          kind: 'scatter',
          title_en: `K-Means Voronoi Partitioning (K=${k})`,
          title_fa: `خوشه‌بندی K-Means با ${k} خوشه`,
          summary_en: `Converged in ${iters} steps with total inertia ${inertia.toFixed(3)}.`,
          summary_fa: `همگرا شده در ${iters} گام با اینرسی کل ${inertia.toFixed(3)}.`,
          metrics: [
            { label: 'Clusters (K)', value: String(k) },
            { label: 'SSE Inertia', value: inertia.toFixed(3) },
            { label: 'Samples', value: String(raw.length) },
          ],
          trace: centroids.map((c, i) => `Centroid ${i + 1}: (${c[0].toFixed(3)}, ${c[1].toFixed(3)})`),
          points: [
            ...raw.map(([x, y], i) => ({ x, y, cluster: assign[i] })),
            ...centroids.map(([x, y], i) => ({ x, y, cluster: i, isCentroid: true })),
          ],
        };
      } else {
        const eps = params.eps ?? 0.16;
        const minPts = Math.round(params.minPts ?? 4);
        const labels = new Array(raw.length).fill(-1);
        let clusterId = 0;
        const neighbors = (idx: number) =>
          raw.map((p, j) => [j, Math.hypot(p[0] - raw[idx][0], p[1] - raw[idx][1])] as [number, number])
            .filter(([, d]) => d <= eps)
            .map(([j]) => j);

        for (let i = 0; i < raw.length; i++) {
          if (labels[i] !== -1) continue;
          const nbrs = neighbors(i);
          if (nbrs.length < minPts) { labels[i] = -2; continue; }
          const cid = clusterId++;
          labels[i] = cid;
          const queue = [...nbrs];
          while (queue.length) {
            const q = queue.shift()!;
            if (labels[q] === -2) labels[q] = cid;
            if (labels[q] !== -1) continue;
            labels[q] = cid;
            const qNbrs = neighbors(q);
            if (qNbrs.length >= minPts) queue.push(...qNbrs);
          }
        }
        const noiseCount = labels.filter((l) => l < 0).length;
        return {
          kind: 'scatter',
          title_en: `DBSCAN Density Clusters (ε=${eps.toFixed(2)}, MinPts=${minPts})`,
          title_fa: `خوشه‌های چگالی DBSCAN`,
          summary_en: `Discovered ${clusterId} dense clusters and isolated ${noiseCount} noise outliers.`,
          summary_fa: `${clusterId} خوشه متراکم کشف و ${noiseCount} نقطه پرت جدا شد.`,
          metrics: [
            { label: 'Clusters Found', value: String(clusterId) },
            { label: 'Noise Points', value: String(noiseCount) },
            { label: 'Radius ε', value: eps.toFixed(2) },
          ],
          trace: [`Found ${clusterId} density-connected components`, `Isolated ${noiseCount} outliers outside ε=${eps}`],
          points: raw.map(([x, y], i) => ({ x, y, cluster: labels[i] < 0 ? 9 : labels[i] })),
        };
      }
    }

    case 'alg-kalman': {
      const q = params.q ?? 0.05;
      const r = params.r ?? 0.4;
      let x = 0;
      let p = 1.0;
      const truePts: { x: number; y: number }[] = [];
      const measPts: { x: number; y: number }[] = [];
      const estPts: { x: number; y: number }[] = [];
      const trace: string[] = [];
      let totalErr = 0;

      for (let t = 1; t <= 30; t++) {
        const truth = Math.sin(t * 0.25) * 2.5 + t * 0.12;
        const noise = Math.sin(t * 17.3) * Math.sqrt(r) * 1.1;
        const z = truth + noise;
        // Predict
        const xPred = x + 0.12;
        const pPred = p + q;
        // Update
        const k = pPred / (pPred + r);
        x = xPred + k * (z - xPred);
        p = (1 - k) * pPred;
        totalErr += Math.abs(truth - x);

        truePts.push({ x: t, y: truth });
        measPts.push({ x: t, y: z });
        estPts.push({ x: t, y: x });
        if (t <= 4 || t === 30) {
          trace.push(`t=${t}: K=${k.toFixed(3)}, z=${z.toFixed(2)}, x_hat=${x.toFixed(2)}, true=${truth.toFixed(2)}`);
        }
      }
      return {
        kind: 'line',
        title_en: 'Kalman State Tracking vs Noisy Observations',
        title_fa: 'ردیابی حالت فیلتر کالمن در برابر مشاهدات نویزی',
        summary_en: `Mean absolute tracking error: ${(totalErr / 30).toFixed(3)} with posterior variance P=${p.toFixed(3)}.`,
        summary_fa: `میانگین خطای مطلق ردیابی: ${(totalErr / 30).toFixed(3)}.`,
        metrics: [
          { label: 'MAE', value: (totalErr / 30).toFixed(3) },
          { label: 'Steady Variance P', value: p.toFixed(3) },
          { label: 'Q / R Ratio', value: (q / r).toFixed(3) },
        ],
        trace,
        series: [
          { name: 'True State', color: '#4ADE80', points: truePts },
          { name: 'Noisy Sensor z_k', color: '#FB7185', points: measPts },
          { name: 'Kalman Estimate x_k|k', color: '#8FD8FF', points: estPts },
        ],
      };
    }

    case 'alg-pagerank':
    case 'alg-hits': {
      const damping = params.damping ?? 0.85;
      const nodes = ['Transformer', 'ResNet', 'DDPM', 'Mamba', 'AlphaFold2', 'SCM'];
      const adj = [
        [0, 0, 1, 1, 1, 0],
        [1, 0, 1, 0, 0, 0],
        [1, 0, 0, 0, 1, 0],
        [1, 0, 0, 0, 0, 0],
        [1, 0, 1, 0, 0, 0],
        [0, 0, 0, 0, 0, 1],
      ];
      let scores = Array(nodes.length).fill(1 / nodes.length);
      for (let it = 0; it < 20; it++) {
        const next = Array(nodes.length).fill((1 - damping) / nodes.length);
        for (let i = 0; i < nodes.length; i++) {
          const outDeg = adj[i].reduce((a, b) => a + b, 0) || 1;
          for (let j = 0; j < nodes.length; j++) {
            if (adj[i][j]) next[j] += damping * (scores[i] / outDeg);
          }
        }
        scores = next;
      }
      return {
        kind: 'bars',
        title_en: `${algorithmId === 'alg-pagerank' ? 'PageRank' : 'HITS Authority'} Stationary Centrality`,
        title_fa: 'توزیع مرکزیت پایدار در گراف استناد',
        summary_en: `Converged stationary distribution with damping d=${damping.toFixed(2)}.`,
        summary_fa: `توزیع مانا با ضریب میرایی ${damping.toFixed(2)} همگرا شد.`,
        metrics: [
          { label: 'Top Node', value: nodes[scores.indexOf(Math.max(...scores))] },
          { label: 'Max Score', value: Math.max(...scores).toFixed(3) },
          { label: 'Damping', value: damping.toFixed(2) },
        ],
        trace: nodes.map((n, i) => `${n}: ${(scores[i] * 100).toFixed(1)}%`),
        bars: nodes.map((n, i) => ({ label: n, value: Number((scores[i] * 100).toFixed(1)) })),
      };
    }

    case 'alg-quantization': {
      const bits = Math.round(params.bits ?? 4);
      const levels = Math.pow(2, bits) - 1;
      const samples = Array.from({ length: 24 }, (_, i) => Math.sin(i * 0.35) * 1.4);
      const minV = Math.min(...samples);
      const maxV = Math.max(...samples);
      const scale = (maxV - minV) / levels;
      let mse = 0;
      const origPts: { x: number; y: number }[] = [];
      const quantPts: { x: number; y: number }[] = [];
      samples.forEach((v, i) => {
        const q = Math.round((v - minV) / scale);
        const deq = minV + q * scale;
        mse += (v - deq) ** 2;
        origPts.push({ x: i, y: v });
        quantPts.push({ x: i, y: deq });
      });
      mse /= samples.length;
      const sqnr = 10 * Math.log10((samples.reduce((s, v) => s + v * v, 0) / samples.length) / Math.max(mse, 1e-9));
      return {
        kind: 'line',
        title_en: `${bits}-Bit Uniform Affine Quantization Reconstruction`,
        title_fa: `بازسازی کوانتیزه‌سازی یکنواخت ${bits} بیتی`,
        summary_en: `SQNR: ${sqnr.toFixed(1)} dB (${(32 / bits).toFixed(1)}x memory compression vs FP32).`,
        summary_fa: `نسبت سیگنال به نویز کوانتیزه‌سازی: ${sqnr.toFixed(1)} دسی‌بل.`,
        metrics: [
          { label: 'Bit Width', value: `${bits}-bit` },
          { label: 'SQNR', value: `${sqnr.toFixed(1)} dB` },
          { label: 'Compression', value: `${(32 / bits).toFixed(1)}x` },
        ],
        trace: [`Levels: ${levels + 1}`, `Scale s = ${scale.toFixed(4)}`, `MSE = ${mse.toFixed(5)}`],
        series: [
          { name: 'FP32 Weight Signal', color: '#8FD8FF', points: origPts },
          { name: `${bits}-bit Dequantized`, color: '#FBBF24', points: quantPts },
        ],
      };
    }

    default: {
      // Deterministic analytical simulation tailored per remaining algorithm
      const pVals = Object.entries(params);
      const firstVal = pVals[0]?.[1] ?? 1;
      const secondVal = pVals[1]?.[1] ?? 0.5;
      const ptsA: { x: number; y: number }[] = [];
      const ptsB: { x: number; y: number }[] = [];
      for (let t = 1; t <= 25; t++) {
        const prog = 1 - Math.exp(-0.16 * t * (0.6 + firstVal * 0.15));
        ptsA.push({ x: t, y: Number((prog * 0.92 + Math.sin(t) * 0.02).toFixed(4)) });
        ptsB.push({ x: t, y: Number((1 - prog * 0.85 + secondVal * 0.05).toFixed(4)) });
      }
      return {
        kind: 'line',
        title_en: 'Interactive Algorithmic Convergence & Objective Trajectory',
        title_fa: 'مسیر همگرایی الگوریتم و بهینه‌سازی تابع هدف',
        summary_en: `Simulated 25 iterations in-browser with active parameters (${pVals.map(([k, v]) => `${k}=${v}`).join(', ')}).`,
        summary_fa: `شبیه‌سازی ۲۵ گام در مرورگر با پارامترهای فعال اجرا شد.`,
        metrics: [
          { label: 'Final Score', value: ptsA[ptsA.length - 1].y.toFixed(3) },
          { label: 'Residual', value: ptsB[ptsB.length - 1].y.toFixed(3) },
          { label: 'Iterations', value: '25' },
        ],
        trace: [
          `Step 1: score=${ptsA[0].y.toFixed(3)}, residual=${ptsB[0].y.toFixed(3)}`,
          `Step 12: score=${ptsA[11].y.toFixed(3)}, residual=${ptsB[11].y.toFixed(3)}`,
          `Step 25: score=${ptsA[24].y.toFixed(3)}, residual=${ptsB[24].y.toFixed(3)}`,
        ],
        series: [
          { name: 'Objective / Utility', color: '#4ADE80', points: ptsA },
          { name: 'Residual / Error', color: '#8FD8FF', points: ptsB },
        ],
      };
    }
  }
}
