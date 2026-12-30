import { useEffect, useMemo, useRef, useState } from 'react';
import { Award, Cpu, RotateCcw, Undo2 } from 'lucide-react';

type MLMode = 'regression' | 'knn' | 'dbscan';

interface Pt {
  x: number;
  y: number;
  label?: 'A' | 'B';
}

const REG_PRESETS: Record<string, Pt[]> = {
  Linear: [
    { x: 0.14, y: 0.2 }, { x: 0.26, y: 0.34 }, { x: 0.42, y: 0.44 },
    { x: 0.56, y: 0.62 }, { x: 0.72, y: 0.72 }, { x: 0.86, y: 0.85 },
  ],
  Outlier: [
    { x: 0.12, y: 0.22 }, { x: 0.25, y: 0.33 }, { x: 0.4, y: 0.46 },
    { x: 0.55, y: 0.58 }, { x: 0.7, y: 0.68 }, { x: 0.84, y: 0.2 },
  ],
  Noisy: [
    { x: 0.12, y: 0.35 }, { x: 0.24, y: 0.24 }, { x: 0.36, y: 0.58 },
    { x: 0.48, y: 0.38 }, { x: 0.6, y: 0.74 }, { x: 0.74, y: 0.52 },
    { x: 0.86, y: 0.82 },
  ],
};

const DEFAULT_KNN: Pt[] = [
  { x: 0.18, y: 0.28, label: 'A' }, { x: 0.24, y: 0.36, label: 'A' },
  { x: 0.28, y: 0.22, label: 'A' }, { x: 0.36, y: 0.34, label: 'A' },
  { x: 0.32, y: 0.46, label: 'A' }, { x: 0.20, y: 0.52, label: 'A' },
  { x: 0.42, y: 0.26, label: 'A' }, { x: 0.45, y: 0.42, label: 'A' },
  { x: 0.26, y: 0.62, label: 'A' }, { x: 0.14, y: 0.40, label: 'A' },
  { x: 0.62, y: 0.60, label: 'B' }, { x: 0.70, y: 0.54, label: 'B' },
  { x: 0.76, y: 0.70, label: 'B' }, { x: 0.66, y: 0.78, label: 'B' },
  { x: 0.82, y: 0.62, label: 'B' }, { x: 0.56, y: 0.74, label: 'B' },
  { x: 0.72, y: 0.42, label: 'B' }, { x: 0.86, y: 0.76, label: 'B' },
  { x: 0.60, y: 0.48, label: 'B' }, { x: 0.80, y: 0.48, label: 'B' },
];

const DB_PRESETS: Record<string, Pt[]> = {
  '3 Blobs': [
    { x: 0.2, y: 0.3 }, { x: 0.24, y: 0.34 }, { x: 0.22, y: 0.26 }, { x: 0.27, y: 0.29 },
    { x: 0.18, y: 0.35 }, { x: 0.26, y: 0.37 }, { x: 0.21, y: 0.39 }, { x: 0.29, y: 0.33 },
    { x: 0.62, y: 0.28 }, { x: 0.66, y: 0.25 }, { x: 0.68, y: 0.32 }, { x: 0.63, y: 0.34 },
    { x: 0.71, y: 0.28 }, { x: 0.65, y: 0.22 }, { x: 0.70, y: 0.35 }, { x: 0.59, y: 0.31 },
    { x: 0.45, y: 0.74 }, { x: 0.49, y: 0.78 }, { x: 0.42, y: 0.79 }, { x: 0.52, y: 0.72 },
    { x: 0.46, y: 0.69 }, { x: 0.54, y: 0.77 }, { x: 0.40, y: 0.72 }, { x: 0.48, y: 0.82 },
    { x: 0.12, y: 0.78 }, { x: 0.88, y: 0.76 }, { x: 0.86, y: 0.18 }, { x: 0.46, y: 0.48 },
  ],
  Moons: [
    ...Array.from({ length: 12 }, (_, i) => {
      const a = (i / 11) * Math.PI;
      return { x: 0.36 + Math.cos(a) * 0.2, y: 0.54 + Math.sin(a) * 0.22 };
    }),
    ...Array.from({ length: 12 }, (_, i) => {
      const a = (i / 11) * Math.PI;
      return { x: 0.58 + Math.cos(a) * 0.2, y: 0.46 - Math.sin(a) * 0.22 };
    }),
    { x: 0.14, y: 0.18 }, { x: 0.88, y: 0.82 },
  ],
};

const CLUSTER_COLORS = ['#22d3ee', '#9333ea', '#3b82f6', '#34d399', '#f59e0b'];

function runOLS(pts: Pt[]) {
  if (pts.length < 2) return null;
  const n = pts.length;
  const mx = pts.reduce((s, p) => s + p.x, 0) / n;
  const my = pts.reduce((s, p) => s + p.y, 0) / n;
  let num = 0;
  let den = 0;
  for (const p of pts) {
    num += (p.x - mx) * (p.y - my);
    den += (p.x - mx) ** 2;
  }
  const slope = den === 0 ? 0 : num / den;
  const intercept = my - slope * mx;
  const ssTot = pts.reduce((s, p) => s + (p.y - my) ** 2, 0);
  const ssRes = pts.reduce((s, p) => s + (p.y - (slope * p.x + intercept)) ** 2, 0);
  const r2 = ssTot === 0 ? 1 : Math.max(0, 1 - ssRes / ssTot);
  return { slope, intercept, r2, meanY: my };
}

function runDBSCAN(pts: Pt[], eps: number, minPts: number) {
  const labels = new Array<number>(pts.length).fill(-2);
  const roles = new Array<'CORE' | 'BORDER' | 'NOISE'>(pts.length).fill('NOISE');
  let clusterId = 0;

  const regionQuery = (idx: number) => {
    const out: number[] = [];
    for (let j = 0; j < pts.length; j++) {
      if (Math.hypot(pts[idx].x - pts[j].x, pts[idx].y - pts[j].y) <= eps) out.push(j);
    }
    return out;
  };

  for (let i = 0; i < pts.length; i++) {
    if (labels[i] !== -2) continue;
    const nbrs = regionQuery(i);
    if (nbrs.length < minPts) {
      labels[i] = -1;
      roles[i] = 'NOISE';
      continue;
    }
    labels[i] = clusterId;
    roles[i] = 'CORE';
    const queue = nbrs.filter((n) => n !== i);
    const seen = new Set(queue);
    while (queue.length > 0) {
      const cur = queue.shift()!;
      if (labels[cur] === -1) {
        labels[cur] = clusterId;
        roles[cur] = 'BORDER';
      }
      if (labels[cur] !== -2) continue;
      labels[cur] = clusterId;
      const curNbrs = regionQuery(cur);
      if (curNbrs.length >= minPts) {
        roles[cur] = 'CORE';
        for (const n of curNbrs) {
          if (!seen.has(n)) {
            seen.add(n);
            queue.push(n);
          }
        }
      } else {
        roles[cur] = 'BORDER';
      }
    }
    clusterId++;
  }

  return { labels, roles, clusters: clusterId, noise: labels.filter((l) => l === -1).length };
}

export function MLPlaygroundLab() {
  const [mode, setMode] = useState<MLMode>('regression');
  const [regPts, setRegPts] = useState<Pt[]>(REG_PRESETS.Linear);
  const [showResiduals, setShowResiduals] = useState(true);
  const [dragIdx, setDragIdx] = useState<number | null>(null);

  const [k, setK] = useState<number>(5);
  const [queryPt, setQueryPt] = useState<Pt>({ x: 0.44, y: 0.45 });
  const [showBoundaries, setShowBoundaries] = useState(true);

  const [dbPts, setDbPts] = useState<Pt[]>(DB_PRESETS['3 Blobs']);
  const [eps, setEps] = useState<number>(0.11);
  const [minPts, setMinPts] = useState<number>(3);
  const [hoverDbIdx, setHoverDbIdx] = useState<number | null>(null);

  const [scoreTab, setScoreTab] = useState<'reg' | 'clf' | 'protocol'>('reg');
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const ols = useMemo(() => runOLS(regPts), [regPts]);
  const knn = useMemo(() => {
    const ranked = DEFAULT_KNN.map((p, idx) => ({
      ...p,
      idx,
      dist: Math.hypot(p.x - queryPt.x, p.y - queryPt.y),
    }))
      .sort((a, b) => a.dist - b.dist)
      .slice(0, k);
    const votesA = ranked.filter((r) => r.label === 'A').length;
    const votesB = ranked.length - votesA;
    return { ranked, votesA, votesB, pred: votesA >= votesB ? 'A' : 'B' };
  }, [queryPt, k]);

  const db = useMemo(() => runDBSCAN(dbPts, eps, minPts), [dbPts, eps, minPts]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.clientWidth || 640;
    const h = 320;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const px = (x: number) => x * w;
    const py = (y: number) => (1 - y) * h;

    // Optional real kNN Decision Boundary Heatmap
    if (mode === 'knn' && showBoundaries) {
      const cell = 14;
      for (let gx = 0; gx < w; gx += cell) {
        for (let gy = 0; gy < h; gy += cell) {
          const ux = (gx + cell / 2) / w;
          const uy = 1 - (gy + cell / 2) / h;
          const top = DEFAULT_KNN.map((p) => ({
            d: Math.hypot(p.x - ux, p.y - uy),
            l: p.label,
          }))
            .sort((a, b) => a.d - b.d)
            .slice(0, k);
          const aCount = top.filter((t) => t.l === 'A').length;
          ctx.fillStyle =
            aCount >= top.length - aCount
              ? 'rgba(34,211,238,0.11)'
              : 'rgba(147,51,234,0.13)';
          ctx.fillRect(gx, gy, cell, cell);
        }
      }
    }

    // Subtle plot grid
    ctx.strokeStyle = 'rgba(34,211,238,0.08)';
    ctx.lineWidth = 1;
    for (let i = 1; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo((w * i) / 6, 0);
      ctx.lineTo((w * i) / 6, h);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, (h * i) / 6);
      ctx.lineTo(w, (h * i) / 6);
      ctx.stroke();
    }

    if (mode === 'regression') {
      if (ols) {
        if (showResiduals) {
          ctx.setLineDash([4, 4]);
          ctx.strokeStyle = 'rgba(148,163,184,0.28)';
          ctx.beginPath();
          ctx.moveTo(0, py(ols.meanY));
          ctx.lineTo(w, py(ols.meanY));
          ctx.stroke();

          ctx.strokeStyle = 'rgba(34,211,238,0.45)';
          ctx.lineWidth = 1.3;
          for (const p of regPts) {
            ctx.beginPath();
            ctx.moveTo(px(p.x), py(p.y));
            ctx.lineTo(px(p.x), py(ols.slope * p.x + ols.intercept));
            ctx.stroke();
          }
          ctx.setLineDash([]);
        }

        ctx.strokeStyle = '#9333ea';
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.moveTo(0, py(ols.intercept));
        ctx.lineTo(w, py(ols.slope + ols.intercept));
        ctx.stroke();
      }

      regPts.forEach((p, idx) => {
        ctx.fillStyle = dragIdx === idx ? '#67e8f9' : '#22d3ee';
        ctx.strokeStyle = dragIdx === idx ? '#ffffff' : 'rgba(5,8,22,0.9)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(px(p.x), py(p.y), dragIdx === idx ? 8.5 : 6.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
    } else if (mode === 'knn') {
      const qx = px(queryPt.x);
      const qy = py(queryPt.y);
      const radiusPx = Math.max(...knn.ranked.map((r) => Math.hypot(px(r.x) - qx, py(r.y) - qy)));

      ctx.strokeStyle = 'rgba(34,211,238,0.45)';
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.arc(qx, qy, radiusPx, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      for (const r of knn.ranked) {
        ctx.strokeStyle = r.label === 'A' ? 'rgba(34,211,238,0.65)' : 'rgba(168,85,247,0.7)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(qx, qy);
        ctx.lineTo(px(r.x), py(r.y));
        ctx.stroke();
      }

      for (const p of DEFAULT_KNN) {
        ctx.fillStyle = p.label === 'A' ? '#22d3ee' : '#a855f7';
        ctx.beginPath();
        ctx.arc(px(p.x), py(p.y), 5.5, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = knn.pred === 'A' ? '#22d3ee' : '#a855f7';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(qx, qy, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      // Optional hover epsilon neighborhood ring
      if (hoverDbIdx !== null && dbPts[hoverDbIdx]) {
        const hp = dbPts[hoverDbIdx];
        ctx.fillStyle = 'rgba(34,211,238,0.08)';
        ctx.strokeStyle = 'rgba(34,211,238,0.55)';
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.ellipse(px(hp.x), py(hp.y), eps * w, eps * h, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.setLineDash([]);
      }

      dbPts.forEach((p, idx) => {
        const lbl = db.labels[idx];
        const role = db.roles[idx];
        ctx.fillStyle = lbl === -1 ? '#64748b' : CLUSTER_COLORS[lbl % CLUSTER_COLORS.length];
        ctx.strokeStyle = hoverDbIdx === idx ? '#fff' : 'rgba(5,8,22,0.85)';
        ctx.lineWidth = hoverDbIdx === idx ? 2.5 : 1.5;
        ctx.beginPath();
        ctx.arc(px(p.x), py(p.y), role === 'CORE' ? 6.8 : role === 'BORDER' ? 5.2 : 4.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
    }
  }, [mode, regPts, ols, showResiduals, dragIdx, queryPt, knn, showBoundaries, k, dbPts, db, eps, hoverDbIdx]);

  const toNorm = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: Math.max(0.03, Math.min(0.97, (e.clientX - rect.left) / rect.width)),
      y: Math.max(0.03, Math.min(0.97, 1 - (e.clientY - rect.top) / rect.height)),
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const pt = toNorm(e);
    if (mode === 'regression') {
      const hit = regPts.findIndex((p) => Math.hypot(p.x - pt.x, p.y - pt.y) < 0.045);
      if (hit >= 0) {
        e.currentTarget.setPointerCapture(e.pointerId);
        setDragIdx(hit);
      } else {
        setRegPts((prev) => [...prev, pt]);
      }
    } else if (mode === 'knn') {
      setQueryPt(pt);
    } else {
      setDbPts((prev) => [...prev, pt]);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const pt = toNorm(e);
    if (mode === 'regression' && dragIdx !== null) {
      setRegPts((prev) => prev.map((p, i) => (i === dragIdx ? pt : p)));
    } else if (mode === 'knn' && e.buttons === 1) {
      setQueryPt(pt);
    } else if (mode === 'dbscan') {
      const hit = dbPts.findIndex((p) => Math.hypot(p.x - pt.x, p.y - pt.y) < 0.04);
      setHoverDbIdx(hit >= 0 ? hit : null);
    }
  };

  const handlePointerUp = () => setDragIdx(null);

  return (
    <div className="space-y-6">
      <div className="system-panel rounded-2xl p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Cpu className="h-4 w-4 text-cyan-300" />
            <h3 className="font-[family-name:var(--font-display)] text-sm font-bold tracking-[0.1em] text-white">
              INTERACTIVE ML PLAYGROUND
            </h3>
          </div>
          <span className="rounded border border-cyan-400/30 bg-cyan-500/10 px-2 py-0.5 font-mono text-[9px] tracking-[0.14em] text-cyan-200">
            {mode === 'regression'
              ? 'CLICK TO ADD · DRAG POINTS'
              : mode === 'knn'
              ? 'CLICK OR DRAG QUERY POINT'
              : 'CLICK TO ADD · HOVER TO INSPECT ε'}
          </span>
        </div>

        {/* Mode Switcher + Context Controls */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-lg border border-slate-800 bg-slate-950/85 p-1 font-mono text-[10px]">
            {(
              [
                ['regression', 'LINEAR REGRESSION'],
                ['knn', 'KNN'],
                ['dbscan', 'DBSCAN'],
              ] as const
            ).map(([m, label]) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={`rounded-md px-3 py-1.5 font-semibold transition ${
                  mode === m
                    ? 'bg-gradient-to-r from-blue-600/35 to-violet-600/35 text-white'
                    : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {mode === 'regression' && (
            <div className="flex flex-wrap items-center gap-1.5">
              {Object.keys(REG_PRESETS).map((name) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => setRegPts(REG_PRESETS[name])}
                  className="rounded-md border border-slate-700 bg-slate-950/70 px-2.5 py-1 font-mono text-[10px] text-slate-300 hover:border-cyan-400/50 hover:text-white"
                >
                  {name}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setShowResiduals((v) => !v)}
                className={`rounded-md border px-2.5 py-1 font-mono text-[10px] ${
                  showResiduals
                    ? 'border-cyan-400/50 bg-cyan-500/15 text-cyan-200'
                    : 'border-slate-700 text-slate-400'
                }`}
              >
                RESIDUALS
              </button>
              <button
                type="button"
                onClick={() => setRegPts((p) => p.slice(0, -1))}
                className="inline-flex items-center gap-1 rounded-md border border-slate-700 px-2 py-1 font-mono text-[10px] text-slate-300 hover:text-white"
              >
                <Undo2 className="h-3 w-3" />
              </button>
              <button
                type="button"
                onClick={() => setRegPts(REG_PRESETS.Linear)}
                aria-label="Reset regression"
                className="inline-flex items-center gap-1 rounded-md border border-slate-700 px-2 py-1 font-mono text-[10px] text-slate-300 hover:text-white"
              >
                <RotateCcw className="h-3 w-3" />
              </button>
            </div>
          )}

          {mode === 'knn' && (
            <div className="flex flex-wrap items-center gap-3 font-mono text-[10px]">
              <label className="flex items-center gap-2 text-cyan-200">
                <span>k = {k}</span>
                <input
                  type="range"
                  min={1}
                  max={9}
                  step={2}
                  value={k}
                  onChange={(e) => setK(Number(e.target.value))}
                  className="accent-cyan-400"
                />
              </label>
              <button
                type="button"
                onClick={() => setShowBoundaries((v) => !v)}
                className={`rounded-md border px-2.5 py-1 ${
                  showBoundaries
                    ? 'border-violet-400/55 bg-violet-600/20 text-violet-100'
                    : 'border-slate-700 text-slate-400'
                }`}
              >
                BOUNDARIES
              </button>
            </div>
          )}

          {mode === 'dbscan' && (
            <div className="flex flex-wrap items-center gap-3 font-mono text-[10px]">
              {Object.keys(DB_PRESETS).map((name) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => setDbPts(DB_PRESETS[name])}
                  className="rounded-md border border-slate-700 bg-slate-950/70 px-2.5 py-1 text-slate-300 hover:border-cyan-400/50"
                >
                  {name}
                </button>
              ))}
              <label className="flex items-center gap-1.5 text-cyan-200">
                <span>ε={eps.toFixed(2)}</span>
                <input
                  type="range"
                  min={0.05}
                  max={0.22}
                  step={0.01}
                  value={eps}
                  onChange={(e) => setEps(Number(e.target.value))}
                  className="w-20 accent-cyan-400"
                />
              </label>
              <label className="flex items-center gap-1.5 text-violet-200">
                <span>min={minPts}</span>
                <input
                  type="range"
                  min={2}
                  max={6}
                  step={1}
                  value={minPts}
                  onChange={(e) => setMinPts(Number(e.target.value))}
                  className="w-16 accent-violet-400"
                />
              </label>
            </div>
          )}
        </div>

        <div className="overflow-hidden rounded-xl border border-slate-800/90 bg-[#040714]">
          <canvas
            ref={canvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={() => {
              setDragIdx(null);
              setHoverDbIdx(null);
            }}
            className="block h-[320px] w-full cursor-crosshair touch-none"
            aria-label="Interactive ML Playground canvas"
          />
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-slate-300">
          {mode === 'regression' && (
            <>
              <span>Tip: Drag a point up/down to feel how outliers pull the OLS line.</span>
              <span>
                PTS <strong className="text-white">{regPts.length}</strong> · y ={' '}
                <strong className="text-cyan-300">{ols ? `${ols.slope.toFixed(2)}x + ${ols.intercept.toFixed(2)}` : '—'}</strong> · R²{' '}
                <strong className="text-violet-300">{ols ? ols.r2.toFixed(3) : '—'}</strong>
              </span>
            </>
          )}
          {mode === 'knn' && (
            <>
              <span>White dot = query point · Colored regions = live k-NN decision map.</span>
              <span>
                VOTES A:B <strong className="text-white">{knn.votesA}:{knn.votesB}</strong> · CLASS{' '}
                <strong className={knn.pred === 'A' ? 'text-cyan-300' : 'text-violet-300'}>
                  {knn.pred}
                </strong>
              </span>
            </>
          )}
          {mode === 'dbscan' && (
            <>
              <span>
                {hoverDbIdx !== null
                  ? `Point #${hoverDbIdx + 1}: ${db.roles[hoverDbIdx]} (Cluster ${
                      db.labels[hoverDbIdx] === -1 ? 'NOISE' : db.labels[hoverDbIdx] + 1
                    })`
                  : 'Hover any point to inspect its ε-neighborhood circle and role.'}
              </span>
              <span>
                CLUSTERS <strong className="text-cyan-300">{db.clusters}</strong> · NOISE{' '}
                <strong className="text-slate-200">{db.noise}</strong>
              </span>
            </>
          )}
        </div>
      </div>

      {/* Verified CareCost Model Scoreboard */}
      <div className="system-panel system-panel-violet rounded-2xl p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Award className="h-4 w-4 text-violet-300" />
            <h3 className="font-[family-name:var(--font-display)] text-sm font-bold tracking-[0.1em] text-white">
              CARECOST MODEL SCOREBOARD
            </h3>
          </div>
          <div className="inline-flex rounded-lg border border-slate-800 bg-slate-950/80 p-0.5 font-mono text-[9px]">
            {(
              [
                ['reg', 'REGRESSION'],
                ['clf', 'CLASSIFICATION'],
                ['protocol', 'PROTOCOL'],
              ] as const
            ).map(([t, label]) => (
              <button
                key={t}
                type="button"
                onClick={() => setScoreTab(t)}
                className={`rounded-md px-2.5 py-1 transition ${
                  scoreTab === t ? 'bg-violet-600/35 text-white' : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {scoreTab === 'reg' && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {[
              { label: 'REGRESSION R²', value: '0.6870', sub: 'Variance explained (holdout)' },
              { label: 'RMSE', value: '₹48.644k', sub: 'Root mean squared error' },
              { label: 'MAE', value: '₹21.637k', sub: 'Mean absolute error' },
            ].map((m) => (
              <div key={m.label} className="rounded-lg border border-slate-800 bg-[#05091a]/80 p-4 text-center">
                <p className="font-[family-name:var(--font-display)] text-xl font-bold text-white">{m.value}</p>
                <p className="mt-1 font-mono text-[10px] text-cyan-300">{m.label}</p>
                <p className="mt-0.5 text-[11px] text-slate-400">{m.sub}</p>
              </div>
            ))}
          </div>
        )}

        {scoreTab === 'clf' && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {[
              { label: 'HOLDOUT ROC-AUC', value: '0.7406', sub: 'Hospitalisation probability (800 rows)' },
              { label: '5-FOLD CV AUC', value: '0.746 ± 0.020', sub: 'Stratified outer folds (3,200 dev rows)' },
            ].map((m) => (
              <div key={m.label} className="rounded-lg border border-slate-800 bg-[#05091a]/80 p-4 text-center">
                <p className="font-[family-name:var(--font-display)] text-xl font-bold text-white">{m.value}</p>
                <p className="mt-1 font-mono text-[10px] text-violet-300">{m.label}</p>
                <p className="mt-0.5 text-[11px] text-slate-400">{m.sub}</p>
              </div>
            ))}
          </div>
        )}

        {scoreTab === 'protocol' && (
          <ul className="space-y-1.5 rounded-lg border border-slate-800 bg-[#05091a]/80 p-4 text-xs text-slate-300">
            <li>• Leak-free fold-local preprocessing fit strictly inside each training fold.</li>
            <li>• Compared regression, tree/bagging, AdaBoost (patience 20), XGBoost (early_stopping_rounds=25), and ANN families.</li>
            <li>• Offline recorded outputs from Team 4’s ML Case Study Hackathon — not live predictions.</li>
          </ul>
        )}
      </div>
    </div>
  );
}
