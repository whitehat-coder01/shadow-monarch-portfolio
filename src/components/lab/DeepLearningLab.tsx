import { useEffect, useRef, useState } from 'react';
import { Activity, Network, Pause, Play, RotateCcw, SkipForward } from 'lucide-react';

export function DeepLearningLab() {
  const [history, setHistory] = useState<number[]>([0.2]);
  const [lr, setLr] = useState(0.15);
  const [autoTrain, setAutoTrain] = useState(false);
  const [layers, setLayers] = useState(12);
  const [logScale, setLogScale] = useState(false);

  const curveRef = useRef<HTMLCanvasElement>(null);

  const target = 2.0;
  const wParam = history[history.length - 1];
  const step = history.length - 1;
  const loss = (wParam - target) ** 2;
  const grad = 2 * (wParam - target);

  const takeStep = () => {
    setHistory((prev) => {
      const cur = prev[prev.length - 1];
      const next = cur - lr * 2 * (cur - target);
      if (Math.abs(next) > 20) {
        setAutoTrain(false);
        return prev;
      }
      return [...prev.slice(-29), next];
    });
  };

  useEffect(() => {
    if (!autoTrain) return;
    const id = window.setInterval(takeStep, 420);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoTrain, lr]);

  const resetGD = () => {
    setAutoTrain(false);
    setHistory([0.2]);
  };

  // Draw Loss Parabola L(w) = (w-2)^2 with plotted descent trail
  useEffect(() => {
    const canvas = curveRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.clientWidth || 580;
    const h = 230;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const padX = 32;
    const padY = 24;
    const cw = w - padX * 2;
    const ch = h - padY * 2;

    const mapX = (val: number) => padX + ((val + 0.5) / 5.0) * cw;
    const mapY = (val: number) => h - padY - (Math.min(6.5, val) / 6.5) * ch;

    // Grid
    ctx.strokeStyle = 'rgba(34,211,238,0.08)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = padY + (ch * i) / 4;
      ctx.beginPath();
      ctx.moveTo(padX, y);
      ctx.lineTo(w - padX, y);
      ctx.stroke();
    }

    // Optimum line w=2
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = 'rgba(52,211,153,0.45)';
    ctx.beginPath();
    ctx.moveTo(mapX(target), padY);
    ctx.lineTo(mapX(target), h - padY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Parabola curve
    ctx.beginPath();
    ctx.strokeStyle = '#2563eb';
    ctx.lineWidth = 2.5;
    for (let i = 0; i <= 100; i++) {
      const xv = -0.5 + (i / 100) * 5.0;
      const yv = (xv - target) ** 2;
      if (i === 0) ctx.moveTo(mapX(xv), mapY(yv));
      else ctx.lineTo(mapX(xv), mapY(yv));
    }
    ctx.stroke();

    // Descent trajectory trail
    if (history.length > 1) {
      ctx.beginPath();
      ctx.strokeStyle = 'rgba(147,51,234,0.8)';
      ctx.lineWidth = 1.8;
      history.forEach((hv, i) => {
        const cx = mapX(hv);
        const cy = mapY((hv - target) ** 2);
        if (i === 0) ctx.moveTo(cx, cy);
        else ctx.lineTo(cx, cy);
      });
      ctx.stroke();
    }

    // Past steps
    history.forEach((hv, i) => {
      const isLast = i === history.length - 1;
      const cx = mapX(hv);
      const cy = mapY((hv - target) ** 2);
      ctx.fillStyle = isLast ? '#22d3ee' : 'rgba(168,85,247,0.75)';
      ctx.strokeStyle = isLast ? '#ffffff' : 'transparent';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(cx, cy, isLast ? 7 : 3.5, 0, Math.PI * 2);
      ctx.fill();
      if (isLast) ctx.stroke();
    });

    ctx.fillStyle = '#94a3b8';
    ctx.font = '10px "JetBrains Mono", monospace';
    ctx.fillText('w = 0', mapX(0) - 12, h - 7);
    ctx.fillStyle = '#34d399';
    ctx.fillText('min (w=2)', mapX(2) - 24, h - 7);
    ctx.fillStyle = '#94a3b8';
    ctx.fillText('w = 4', mapX(4) - 12, h - 7);
  }, [history]);

  const sigGrad = Math.pow(0.25, layers);
  const tanhGrad = Math.pow(0.62, layers);
  const reluGrad = 1.0;

  const pctFor = (val: number) => {
    if (!logScale) return Math.max(2, Math.min(100, val * 100));
    const clamped = Math.max(1e-16, val);
    return Math.max(4, Math.min(100, ((Math.log10(clamped) + 16) / 16) * 100));
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Live Loss Curve + Gradient Descent Training Loop */}
      <div className="system-panel rounded-2xl p-5 sm:p-6 lg:col-span-7">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Network className="h-4 w-4 text-cyan-300" />
            <h3 className="font-[family-name:var(--font-display)] text-sm font-bold tracking-[0.1em] text-white">
              GRADIENT DESCENT LOSS CURVE
            </h3>
          </div>
          <span className="rounded border border-cyan-400/30 bg-cyan-500/10 px-2 py-0.5 font-mono text-[9px] tracking-[0.14em] text-cyan-200">
            TRY lr = 0.85 TO SEE OSCILLATION
          </span>
        </div>

        <div className="overflow-hidden rounded-xl border border-slate-800/90 bg-[#040714] p-2">
          <canvas ref={curveRef} className="block h-[230px] w-full" aria-label="Gradient descent parabola loss curve" />
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { k: 'STEP', v: `${step}` },
            { k: 'WEIGHT w', v: wParam.toFixed(3) },
            { k: 'LOSS (w−2)²', v: loss.toFixed(4) },
            { k: 'GRADIENT', v: grad.toFixed(3) },
          ].map((item) => (
            <div
              key={item.k}
              className="rounded-lg border border-slate-800 bg-[#05091a] px-3 py-2 text-center font-mono"
            >
              <p className="text-[9px] text-slate-400">{item.k}</p>
              <p className="mt-0.5 text-xs font-bold text-cyan-300">{item.v}</p>
            </div>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <label className="flex items-center gap-2.5 font-mono text-[10px] text-slate-200">
            <span>lr = {lr.toFixed(2)}</span>
            <input
              type="range"
              min={0.05}
              max={0.95}
              step={0.05}
              value={lr}
              onChange={(e) => setLr(Number(e.target.value))}
              className="w-32 accent-cyan-400"
            />
          </label>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setAutoTrain((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-1.5 font-mono text-[10px] font-semibold transition ${
                autoTrain
                  ? 'border-violet-400/70 bg-violet-600/25 text-white'
                  : 'border-cyan-400/55 bg-blue-600/20 text-cyan-100 hover:border-cyan-300'
              }`}
            >
              {autoTrain ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
              {autoTrain ? 'PAUSE' : 'AUTO-TRAIN'}
            </button>
            <button
              type="button"
              onClick={takeStep}
              className="inline-flex items-center gap-1 rounded-lg border border-blue-400/45 bg-blue-600/15 px-3 py-1.5 font-mono text-[10px] font-semibold text-blue-100 hover:border-cyan-300"
            >
              <SkipForward className="h-3 w-3" />
              STEP GD
            </button>
            <button
              type="button"
              onClick={resetGD}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-2.5 py-1.5 font-mono text-[10px] text-slate-300 hover:text-white"
            >
              <RotateCcw className="h-3 w-3" />
            </button>
          </div>
        </div>
      </div>

      {/* Vanishing Gradients Per-Layer Visualizer */}
      <div className="system-panel system-panel-violet flex flex-col justify-between rounded-2xl p-5 sm:p-6 lg:col-span-5">
        <div>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-violet-300" />
              <h3 className="font-[family-name:var(--font-display)] text-sm font-bold tracking-[0.1em] text-white">
                VANISHING GRADIENTS
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setLogScale((v) => !v)}
              className={`rounded-md border px-2 py-0.5 font-mono text-[9px] font-semibold ${
                logScale
                  ? 'border-violet-400/60 bg-violet-600/25 text-white'
                  : 'border-slate-700 text-slate-300'
              }`}
            >
              {logScale ? 'SCALE: LOG' : 'SCALE: LINEAR'}
            </button>
          </div>

          <label className="mt-2 block font-mono text-[10px] text-cyan-200">
            <div className="mb-1.5 flex justify-between">
              <span>NETWORK DEPTH</span>
              <span className="font-bold text-white">{layers} LAYERS</span>
            </div>
            <input
              type="range"
              min={1}
              max={24}
              value={layers}
              onChange={(e) => setLayers(Number(e.target.value))}
              className="w-full accent-violet-400"
            />
          </label>

          <div className="mt-5 space-y-4">
            {[
              {
                name: 'Sigmoid (0.25^L)',
                val: sigGrad.toExponential(2),
                pct: pctFor(sigGrad),
                color: 'from-rose-500 to-violet-500',
              },
              {
                name: 'Tanh (0.62^L)',
                val: tanhGrad < 0.001 ? tanhGrad.toExponential(2) : tanhGrad.toFixed(4),
                pct: pctFor(tanhGrad),
                color: 'from-blue-500 to-violet-400',
              },
              {
                name: 'ReLU (1.00^L)',
                val: reluGrad.toFixed(4),
                pct: 100,
                color: 'from-cyan-400 to-blue-500',
              },
            ].map((bar) => (
              <div key={bar.name}>
                <div className="mb-1 flex justify-between font-mono text-[11px]">
                  <span className="text-slate-200">{bar.name}</span>
                  <span className="font-bold text-cyan-200">{bar.val}</span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-900">
                  <div
                    className={`h-full rounded-full bg-gradient-to-r ${bar.color} transition-all duration-300`}
                    style={{ width: `${bar.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Mini Per-Layer Sigmoid Attenuation Sparkbars */}
          <div className="mt-5 rounded-lg border border-slate-800 bg-[#040714] p-3">
            <p className="mb-2 font-mono text-[9px] tracking-[0.16em] text-slate-400">
              SIGMOID GRADIENT ACROSS L1 → L{layers}
            </p>
            <div className="flex h-12 items-end gap-1">
              {Array.from({ length: layers }, (_, idx) => {
                const v = Math.pow(0.25, idx + 1);
                const hPct = Math.max(4, logScale ? pctFor(v) : v * 100);
                return (
                  <div
                    key={idx}
                    title={`Layer ${idx + 1}: ${v.toExponential(2)}`}
                    className="flex-1 rounded-t bg-gradient-to-t from-violet-600/40 to-rose-400/90 transition-all duration-300"
                    style={{ height: `${hPct}%` }}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
