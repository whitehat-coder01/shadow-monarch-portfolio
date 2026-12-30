import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BarChart3, FlaskConical, Pause, Play, Plus, RotateCcw } from 'lucide-react';

type DistKind = 'uniform' | 'skewed' | 'bimodal' | 'exponential';

function sampleOne(dist: DistKind): number {
  if (dist === 'uniform') return Math.random();
  if (dist === 'skewed') return Math.pow(Math.random(), 2.8);
  if (dist === 'exponential') {
    const u = Math.max(1e-6, Math.random());
    return Math.min(0.999, -Math.log(u) / 4.2);
  }
  return Math.random() < 0.5
    ? Math.max(0, Math.min(1, 0.2 + (Math.random() - 0.5) * 0.16))
    : Math.max(0, Math.min(1, 0.8 + (Math.random() - 0.5) * 0.16));
}

function mean(arr: number[]) {
  return arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0;
}

function stdDev(arr: number[], m: number) {
  if (arr.length < 2) return 0;
  return Math.sqrt(arr.reduce((s, v) => s + (v - m) ** 2, 0) / (arr.length - 1));
}

interface TestRec {
  name: string;
  useWhen: string;
  hypothesis: string;
  projectLink?: string;
}

function recommendTest(goal: string, groups: string, shape: string): TestRec {
  if (goal === 'categorical') {
    return {
      name: 'Chi-square test of independence',
      useWhen:
        'Tests whether two categorical variables (e.g., loan outcome vs contract type) are statistically associated.',
      hypothesis: 'H₀: Variables are independent · H₁: Variables are associated',
      projectLink: 'Used in Consumer Lending Risk Insights',
    };
  }
  if (groups === 'one') {
    if (shape === 'known-sd') {
      return {
        name: 'Z-test',
        useWhen:
          'Compares a sample mean to a known population mean when population σ is known and sample size is large.',
        hypothesis: 'H₀: μ = μ₀ · H₁: μ ≠ μ₀',
      };
    }
    return {
      name: 'One-sample t-test',
      useWhen:
        'Compares a sample mean against a benchmark value when population σ is unknown.',
      hypothesis: 'H₀: μ = μ₀ · H₁: μ ≠ μ₀',
    };
  }
  if (groups === 'paired') {
    return {
      name: 'Paired t-test',
      useWhen:
        'Compares before-and-after measurements from the same subjects or identical pipelines.',
      hypothesis: 'H₀: μ_diff = 0 · H₁: μ_diff ≠ 0',
    };
  }
  if (groups === 'two') {
    if (shape === 'skewed') {
      return {
        name: 'Mann–Whitney U test',
        useWhen:
          'Non-parametric rank test comparing two independent groups when distributions are skewed or contain heavy outliers.',
        hypothesis: 'H₀: Same rank distribution · H₁: Distributions differ',
        projectLink: 'Used in Consumer Lending Risk Insights',
      };
    }
    return {
      name: 'Two-sample t-test (Welch’s)',
      useWhen:
        'Compares means of two independent groups without assuming equal population variances.',
      hypothesis: 'H₀: μ₁ = μ₂ · H₁: μ₁ ≠ μ₂',
      projectLink: 'Used in Consumer Lending Risk Insights',
    };
  }
  return {
    name: 'One-way ANOVA',
    useWhen: 'Checks whether mean values differ significantly across three or more independent groups.',
    hypothesis: 'H₀: μ₁ = μ₂ = … = μₖ · H₁: At least one mean differs',
  };
}

const TEST_PRESETS = [
  {
    label: 'Loan Risk Skew',
    goal: 'numeric' as const,
    groups: 'two' as const,
    shape: 'skewed' as const,
  },
  {
    label: 'A/B Conversion',
    goal: 'categorical' as const,
    groups: 'two' as const,
    shape: 'normal' as const,
  },
  {
    label: 'Before/After Latency',
    goal: 'numeric' as const,
    groups: 'paired' as const,
    shape: 'normal' as const,
  },
  {
    label: 'Multi-Region Sales',
    goal: 'numeric' as const,
    groups: 'multi' as const,
    shape: 'normal' as const,
  },
];

export function StatsLab() {
  const [dist, setDist] = useState<DistKind>('skewed');
  const [sampleSize, setSampleSize] = useState<number>(15);
  const [means, setMeans] = useState<number[]>([]);
  const [streaming, setStreaming] = useState<boolean>(false);
  const [showNormal, setShowNormal] = useState<boolean>(true);
  const [hoverBin, setHoverBin] = useState<{ idx: number; count: number; lo: number; hi: number } | null>(null);
  const [resetTick, setResetTick] = useState<number>(0);

  const popCanvasRef = useRef<HTMLCanvasElement>(null);
  const histCanvasRef = useRef<HTMLCanvasElement>(null);

  const [goal, setGoal] = useState<'numeric' | 'categorical'>('numeric');
  const [groups, setGroups] = useState<'one' | 'two' | 'paired' | 'multi'>('two');
  const [shape, setShape] = useState<'normal' | 'skewed' | 'known-sd'>('skewed');

  const addBatch = useCallback(
    (count: number) => {
      const batch: number[] = [];
      for (let i = 0; i < count; i++) {
        let sum = 0;
        for (let j = 0; j < sampleSize; j++) sum += sampleOne(dist);
        batch.push(sum / sampleSize);
      }
      setMeans((prev) => [...prev.slice(-1199 + count), ...batch]);
    },
    [dist, sampleSize]
  );

  // Reset and seed initial samples when distribution, sample size, or resetTick changes
  useEffect(() => {
    setStreaming(false);
    const seed: number[] = [];
    for (let i = 0; i < 300; i++) {
      let sum = 0;
      for (let j = 0; j < sampleSize; j++) sum += sampleOne(dist);
      seed.push(sum / sampleSize);
    }
    setMeans(seed);
  }, [dist, sampleSize, resetTick]);

  // Live animated streaming simulation
  useEffect(() => {
    if (!streaming) return;
    const id = window.setInterval(() => {
      addBatch(12);
    }, 85);
    return () => window.clearInterval(id);
  }, [streaming, addBatch]);

  const stats = useMemo(() => {
    const m = mean(means);
    const sd = stdDev(means, m);
    return { count: means.length, mean: m, se: sd };
  }, [means]);

  const bins = 24;
  const binCounts = useMemo(() => {
    const arr = new Array<number>(bins).fill(0);
    for (const v of means) {
      arr[Math.max(0, Math.min(bins - 1, Math.floor(v * bins)))]++;
    }
    return arr;
  }, [means]);

  // Draw small Population Distribution chart
  useEffect(() => {
    const canvas = popCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.clientWidth || 180;
    const h = 88;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const pBins = 24;
    const counts = new Array(pBins).fill(0);
    for (let i = 0; i < 1600; i++) {
      const v = sampleOne(dist);
      counts[Math.max(0, Math.min(pBins - 1, Math.floor(v * pBins)))]++;
    }
    const maxC = Math.max(...counts, 1);
    const bw = (w - 12) / pBins;
    for (let i = 0; i < pBins; i++) {
      const bh = (counts[i] / maxC) * (h - 20);
      ctx.fillStyle = 'rgba(147, 51, 234, 0.72)';
      ctx.fillRect(6 + i * bw + 1, h - 10 - bh, Math.max(1.5, bw - 2), bh);
    }
  }, [dist]);

  // Draw main Sample Means Histogram
  useEffect(() => {
    const canvas = histCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.clientWidth || 640;
    const h = 250;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(34,211,238,0.08)';
    ctx.lineWidth = 1;
    for (let i = 1; i <= 4; i++) {
      const y = (h - 32) * (i / 4);
      ctx.beginPath();
      ctx.moveTo(16, y);
      ctx.lineTo(w - 16, y);
      ctx.stroke();
    }

    const maxC = Math.max(...binCounts, 1);
    const padX = 18;
    const chartW = w - padX * 2;
    const chartH = h - 46;
    const barW = chartW / bins;

    for (let i = 0; i < bins; i++) {
      const bh = (binCounts[i] / maxC) * chartH;
      const x = padX + i * barW + 2;
      const y = h - 28 - bh;
      const isHovered = hoverBin?.idx === i;
      const grad = ctx.createLinearGradient(0, y, 0, h - 28);
      if (isHovered) {
        grad.addColorStop(0, '#67e8f9');
        grad.addColorStop(1, '#a855f7');
      } else {
        grad.addColorStop(0, 'rgba(34,211,238,0.92)');
        grad.addColorStop(0.55, 'rgba(37,99,235,0.75)');
        grad.addColorStop(1, 'rgba(147,51,234,0.42)');
      }
      ctx.fillStyle = grad;
      ctx.fillRect(x, y, Math.max(2, barW - 4), bh);
    }

    if (showNormal && stats.se > 0.005) {
      ctx.beginPath();
      ctx.strokeStyle = '#c084fc';
      ctx.lineWidth = 2.2;
      const step = chartW / 90;
      const peak = 1 / (stats.se * Math.sqrt(2 * Math.PI));
      const scale = ((stats.count / bins) / maxC) * (chartH / (peak || 1));
      for (let i = 0; i <= 90; i++) {
        const px = i / 90;
        const pdf =
          (1 / (stats.se * Math.sqrt(2 * Math.PI))) *
          Math.exp(-0.5 * ((px - stats.mean) / stats.se) ** 2);
        const cx = padX + i * step;
        const cy = h - 28 - Math.min(chartH, pdf * scale);
        if (i === 0) ctx.moveTo(cx, cy);
        else ctx.lineTo(cx, cy);
      }
      ctx.stroke();
    }

    ctx.fillStyle = '#94a3b8';
    ctx.font = '10px "JetBrains Mono", monospace';
    ctx.fillText('0.0', padX, h - 9);
    ctx.fillText('0.5', padX + chartW / 2 - 9, h - 9);
    ctx.fillText('1.0', padX + chartW - 20, h - 9);
  }, [binCounts, stats, showNormal, hoverBin]);

  const handleHistMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const padX = 18;
    const chartW = rect.width - padX * 2;
    const relX = e.clientX - rect.left - padX;
    if (relX < 0 || relX > chartW) {
      setHoverBin(null);
      return;
    }
    const idx = Math.max(0, Math.min(bins - 1, Math.floor((relX / chartW) * bins)));
    setHoverBin({
      idx,
      count: binCounts[idx],
      lo: idx / bins,
      hi: (idx + 1) / bins,
    });
  };

  const rec = recommendTest(goal, groups, shape);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Animated CLT Simulator */}
      <div className="system-panel rounded-2xl p-5 sm:p-6 lg:col-span-7">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-cyan-300" />
            <h3 className="font-[family-name:var(--font-display)] text-sm font-bold tracking-[0.1em] text-white">
              LIVE CLT SIMULATOR
            </h3>
          </div>
          <span className="rounded border border-cyan-400/30 bg-cyan-500/10 px-2 py-0.5 font-mono text-[9px] tracking-[0.14em] text-cyan-200">
            HOVER BARS · STREAM SAMPLES
          </span>
        </div>

        {/* Distribution + Population Preview */}
        <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-center">
          <div className="space-y-3 sm:col-span-8">
            <div className="flex flex-wrap gap-1.5">
              {(['uniform', 'skewed', 'bimodal', 'exponential'] as DistKind[]).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDist(d)}
                  className={`rounded-md border px-2.5 py-1 font-mono text-[10px] font-semibold uppercase transition ${
                    dist === d
                      ? 'border-cyan-400/65 bg-blue-600/25 text-white'
                      : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:text-slate-100'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>

            <label className="flex items-center gap-3 font-mono text-[10px] text-cyan-200">
              <span className="shrink-0">SAMPLE SIZE n = {sampleSize}</span>
              <input
                type="range"
                min={1}
                max={50}
                value={sampleSize}
                onChange={(e) => setSampleSize(Number(e.target.value))}
                className="w-full accent-violet-400"
              />
            </label>
          </div>

          <div className="rounded-lg border border-slate-800 bg-[#040714] p-2 sm:col-span-4">
            <p className="mb-1 text-center font-mono text-[8px] tracking-[0.18em] text-violet-300">
              POPULATION SHAPE
            </p>
            <canvas ref={popCanvasRef} className="block h-[66px] w-full" aria-label="Population distribution preview" />
          </div>
        </div>

        {/* Main Histogram */}
        <div className="relative overflow-hidden rounded-xl border border-slate-800/90 bg-[#040714] p-2">
          <canvas
            ref={histCanvasRef}
            onMouseMove={handleHistMove}
            onMouseLeave={() => setHoverBin(null)}
            className="block h-[250px] w-full cursor-crosshair"
            aria-label="CLT sample means histogram"
          />
          {hoverBin && (
            <div className="pointer-events-none absolute top-3 right-3 rounded-md border border-cyan-400/50 bg-[#050816]/90 px-2.5 py-1.5 font-mono text-[10px] text-cyan-100 shadow-lg">
              Bin [{hoverBin.lo.toFixed(2)}–{hoverBin.hi.toFixed(2)}]: <strong>{hoverBin.count}</strong> samples
            </div>
          )}
        </div>

        {/* Metrics & Controls */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-4 font-mono text-[11px]">
            <div>
              <span className="text-slate-500">SAMPLES </span>
              <span className="font-bold text-white">{stats.count}</span>
            </div>
            <div>
              <span className="text-slate-500">MEAN </span>
              <span className="font-bold text-cyan-300">{stats.mean.toFixed(3)}</span>
            </div>
            <div>
              <span className="text-slate-500">STD. ERR </span>
              <span className="font-bold text-violet-300">{stats.se.toFixed(3)}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setStreaming((s) => !s)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-[10px] font-semibold transition ${
                streaming
                  ? 'border-violet-400/70 bg-violet-600/25 text-white'
                  : 'border-cyan-400/55 bg-blue-600/20 text-cyan-100 hover:border-cyan-300'
              }`}
            >
              {streaming ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
              {streaming ? 'PAUSE STREAM' : 'ANIMATE STREAM'}
            </button>
            <button
              type="button"
              onClick={() => addBatch(50)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900/70 px-2.5 py-1.5 font-mono text-[10px] text-slate-200 hover:border-cyan-400/50"
            >
              <Plus className="h-3 w-3" /> 50
            </button>
            <button
              type="button"
              onClick={() => setShowNormal((v) => !v)}
              className={`rounded-lg border px-2.5 py-1.5 font-mono text-[10px] transition ${
                showNormal
                  ? 'border-violet-400/50 bg-violet-600/18 text-violet-200'
                  : 'border-slate-700 text-slate-400'
              }`}
            >
              BELL CURVE
            </button>
            <button
              type="button"
              onClick={() => {
                setStreaming(false);
                setDist('skewed');
                setSampleSize(15);
                setResetTick((t) => t + 1);
              }}
              aria-label="Reset CLT simulator"
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-700 text-slate-300 hover:text-white"
            >
              <RotateCcw className="h-3 w-3" />
            </button>
          </div>
        </div>
      </div>

      {/* Interactive Statistical Test Picker */}
      <div className="system-panel system-panel-violet flex flex-col justify-between rounded-2xl p-5 sm:p-6 lg:col-span-5">
        <div>
          <div className="mb-3 flex items-center gap-2">
            <FlaskConical className="h-4 w-4 text-violet-300" />
            <h3 className="font-[family-name:var(--font-display)] text-sm font-bold tracking-[0.1em] text-white">
              STATISTICAL TEST PICKER
            </h3>
          </div>

          <p className="mb-3 font-mono text-[10px] text-slate-400">LOAD A REAL-WORLD SCENARIO:</p>
          <div className="mb-4 flex flex-wrap gap-1.5">
            {TEST_PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  setGoal(p.goal);
                  setGroups(p.groups);
                  setShape(p.shape);
                }}
                className="rounded-md border border-slate-700/90 bg-slate-950/70 px-2.5 py-1 font-mono text-[9px] text-slate-200 transition hover:border-violet-400/60 hover:text-violet-200"
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="space-y-3">
            <label className="block">
              <span className="mb-1 block font-mono text-[10px] tracking-[0.16em] text-cyan-300 uppercase">
                1 · Data Type
              </span>
              <select
                value={goal}
                onChange={(e) => setGoal(e.target.value as 'numeric' | 'categorical')}
                className="w-full rounded-lg border border-slate-700 bg-[#05091a] px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
              >
                <option value="numeric">Numeric / Continuous</option>
                <option value="categorical">Categorical / Counts</option>
              </select>
            </label>

            <label className="block">
              <span className="mb-1 block font-mono text-[10px] tracking-[0.16em] text-cyan-300 uppercase">
                2 · Groups to Compare
              </span>
              <select
                disabled={goal === 'categorical'}
                value={groups}
                onChange={(e) => setGroups(e.target.value as 'one' | 'two' | 'paired' | 'multi')}
                className="w-full rounded-lg border border-slate-700 bg-[#05091a] px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none disabled:opacity-50"
              >
                <option value="one">1 group vs reference value</option>
                <option value="two">2 independent groups</option>
                <option value="paired">2 paired (before/after) groups</option>
                <option value="multi">3+ independent groups</option>
              </select>
            </label>

            <label className="block">
              <span className="mb-1 block font-mono text-[10px] tracking-[0.16em] text-cyan-300 uppercase">
                3 · Distribution Assumption
              </span>
              <select
                disabled={goal === 'categorical' || groups === 'paired' || groups === 'multi'}
                value={shape}
                onChange={(e) => setShape(e.target.value as 'normal' | 'skewed' | 'known-sd')}
                className="w-full rounded-lg border border-slate-700 bg-[#05091a] px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none disabled:opacity-50"
              >
                <option value="normal">Approx. normal / variance unknown</option>
                <option value="skewed">Skewed / outliers (non-parametric)</option>
                <option value="known-sd">Known population std. deviation</option>
              </select>
            </label>
          </div>
        </div>

        <div className="mt-5 rounded-xl border border-violet-400/40 bg-[#080d26]/92 p-4">
          <p className="font-mono text-[9px] tracking-[0.2em] text-violet-300 uppercase">
            RECOMMENDED TEST
          </p>
          <p className="mt-1 font-[family-name:var(--font-display)] text-base font-bold text-white">
            {rec.name}
          </p>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{rec.useWhen}</p>
          <p className="mt-2 rounded border border-slate-800 bg-[#040714] px-2.5 py-1.5 font-mono text-[10px] text-cyan-200">
            {rec.hypothesis}
          </p>
          {rec.projectLink && (
            <p className="mt-2 font-mono text-[10px] text-violet-300">↗ {rec.projectLink}</p>
          )}
        </div>
      </div>
    </div>
  );
}
