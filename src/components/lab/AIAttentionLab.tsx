import { useMemo, useState } from 'react';
import { Languages, Sparkles } from 'lucide-react';

const TOKENS = ['The', 'model', 'learned', 'fast', 'because', 'it', 'tracked', 'data'];

// Base attention logits (before live temperature-scaled softmax)
const BASE_WEIGHTS: number[][] = [
  [0.34, 0.36, 0.08, 0.04, 0.04, 0.06, 0.04, 0.04],
  [0.10, 0.24, 0.22, 0.08, 0.04, 0.14, 0.08, 0.10],
  [0.04, 0.28, 0.18, 0.16, 0.08, 0.06, 0.08, 0.12],
  [0.02, 0.12, 0.38, 0.20, 0.08, 0.04, 0.06, 0.10],
  [0.02, 0.12, 0.26, 0.10, 0.16, 0.16, 0.10, 0.08],
  [0.04, 0.62, 0.06, 0.03, 0.05, 0.08, 0.06, 0.06],
  [0.02, 0.16, 0.10, 0.04, 0.04, 0.18, 0.16, 0.30],
  [0.03, 0.12, 0.14, 0.05, 0.03, 0.05, 0.32, 0.26],
];

function applyTemperature(row: number[], temp: number): number[] {
  if (Math.abs(temp - 1.0) < 0.01) return row;
  const exps = row.map((p) => Math.exp(Math.log(Math.max(p, 1e-6)) / temp));
  const sum = exps.reduce((a, b) => a + b, 0);
  return exps.map((v) => v / sum);
}

const TRANSLATION_PAIRS = [
  {
    en: ['I', 'love', 'data.'],
    hi: ['मुझे', 'डेटा', 'से', 'प्यार', 'है।'],
    map: [0, 3, 1], // index in hi for each en word
  },
  {
    en: ['Build', 'smart', 'systems.'],
    hi: ['स्मार्ट', 'सिस्टम', 'बनाएं।'],
    map: [2, 0, 1],
  },
  {
    en: ['Data', 'powers', 'AI.'],
    hi: ['डेटा', 'एआई', 'को', 'शक्ति', 'देता है।'],
    map: [0, 3, 1],
  },
];

export function AIAttentionLab() {
  const [selected, setSelected] = useState<number>(5);
  const [temp, setTemp] = useState<number>(1.0);
  const [viewMode, setViewMode] = useState<'arcs' | 'matrix'>('arcs');
  const [pairIdx, setPairIdx] = useState<number>(0);
  const [activeWord, setActiveWord] = useState<number | null>(1);

  const matrix = useMemo(() => BASE_WEIGHTS.map((r) => applyTemperature(r, temp)), [temp]);
  const row = matrix[selected];
  const topTarget = row.reduce((best, val, idx) => (val > row[best] ? idx : best), 0);
  const pair = TRANSLATION_PAIRS[pairIdx];

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Interactive Self-Attention Arcs & Matrix */}
      <div className="system-panel rounded-2xl p-5 sm:p-6 lg:col-span-7">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-cyan-300" />
            <h3 className="font-[family-name:var(--font-display)] text-sm font-bold tracking-[0.1em] text-white">
              SELF-ATTENTION EXPLORER
            </h3>
          </div>

          <div className="inline-flex rounded-lg border border-slate-800 bg-slate-950/80 p-0.5 font-mono text-[9px]">
            <button
              type="button"
              onClick={() => setViewMode('arcs')}
              className={`rounded-md px-2.5 py-1 transition ${
                viewMode === 'arcs' ? 'bg-blue-600/35 text-white' : 'text-slate-400'
              }`}
            >
              ARCS
            </button>
            <button
              type="button"
              onClick={() => setViewMode('matrix')}
              className={`rounded-md px-2.5 py-1 transition ${
                viewMode === 'matrix' ? 'bg-violet-600/35 text-white' : 'text-slate-400'
              }`}
            >
              8×8 MATRIX
            </button>
          </div>
        </div>

        {/* Softmax Temperature Control */}
        <label className="mb-4 flex items-center gap-3 rounded-lg border border-slate-800/90 bg-[#040714] px-3 py-2 font-mono text-[10px] text-cyan-200">
          <span className="shrink-0">SOFTMAX TEMP τ = {temp.toFixed(1)}</span>
          <input
            type="range"
            min={0.3}
            max={2.4}
            step={0.1}
            value={temp}
            onChange={(e) => setTemp(Number(e.target.value))}
            className="w-full accent-cyan-400"
          />
          <span className="shrink-0 text-[9px] text-slate-400">
            {temp < 0.7 ? 'SHARP' : temp > 1.4 ? 'FLAT' : 'BALANCED'}
          </span>
        </label>

        {viewMode === 'arcs' ? (
          <>
            {/* Interactive SVG Attention Arcs */}
            <div className="overflow-x-auto rounded-xl border border-slate-800 bg-[#040714] p-3">
              <svg viewBox="0 0 640 120" className="h-[115px] w-full min-w-[460px]" aria-label="Attention arcs diagram">
                {TOKENS.map((_, idx) => {
                  if (idx === selected) return null;
                  const x1 = 40 + selected * 80;
                  const x2 = 40 + idx * 80;
                  const dist = Math.abs(x2 - x1);
                  const cy = Math.max(12, 102 - dist * 0.24);
                  const w = row[idx];
                  return (
                    <path
                      key={idx}
                      d={`M ${x1} 102 Q ${(x1 + x2) / 2} ${cy} ${x2} 102`}
                      fill="none"
                      stroke={w > 0.22 ? '#22d3ee' : '#9333ea'}
                      strokeOpacity={Math.max(0.08, Math.min(0.95, w * 1.45))}
                      strokeWidth={Math.max(1, w * 9)}
                      strokeLinecap="round"
                    />
                  );
                })}
                {TOKENS.map((tok, idx) => {
                  const cx = 40 + idx * 80;
                  const isQ = idx === selected;
                  return (
                    <g key={tok} onClick={() => setSelected(idx)} className="cursor-pointer">
                      <circle
                        cx={cx}
                        cy={102}
                        r={isQ ? 6 : 4}
                        fill={isQ ? '#a855f7' : '#22d3ee'}
                      />
                    </g>
                  );
                })}
              </svg>

              {/* Clickable / Hoverable Tokens */}
              <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
                {TOKENS.map((tok, idx) => {
                  const w = row[idx];
                  const isQuery = idx === selected;
                  return (
                    <button
                      key={tok + idx}
                      type="button"
                      onClick={() => setSelected(idx)}
                      onMouseEnter={() => setSelected(idx)}
                      style={
                        isQuery
                          ? undefined
                          : {
                              backgroundColor: `rgba(34, 211, 238, ${Math.min(0.45, w * 0.7)})`,
                              borderColor: w > 0.22 ? 'rgba(34,211,238,0.7)' : 'rgba(51,65,85,0.8)',
                            }
                      }
                      className={`rounded-lg border px-1.5 py-2 text-center font-mono text-[11px] transition ${
                        isQuery
                          ? 'border-violet-400 bg-violet-600/35 font-bold text-white shadow-[0_0_16px_rgba(147,51,234,0.45)]'
                          : 'text-slate-100 hover:border-cyan-300'
                      }`}
                    >
                      <div className="truncate">{tok}</div>
                      <div className="mt-0.5 text-[9px] text-cyan-200">{w.toFixed(2)}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px]">
              <span className="text-slate-400">Hover or click any token to re-route attention arcs.</span>
              <span className="text-cyan-300">
                {TOKENS[selected]} → <strong>{TOKENS[topTarget]}</strong> ({row[topTarget].toFixed(2)})
              </span>
            </div>
          </>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-slate-800 bg-[#040714] p-3">
            <div className="grid min-w-[440px] grid-cols-9 gap-1 font-mono text-[9px]">
              <div />
              {TOKENS.map((t, i) => (
                <div key={i} className="truncate text-center text-slate-400">
                  {t}
                </div>
              ))}
              {TOKENS.map((rowTok, rIdx) => (
                <div key={rIdx} className="contents">
                  <div className="flex items-center truncate pr-1 text-right text-slate-300">
                    {rowTok}
                  </div>
                  {matrix[rIdx].map((val, cIdx) => (
                    <button
                      key={cIdx}
                      type="button"
                      onClick={() => setSelected(rIdx)}
                      title={`${rowTok} → ${TOKENS[cIdx]}: ${val.toFixed(2)}`}
                      style={{
                        backgroundColor: `rgba(34,211,238,${Math.min(0.92, val * 1.35)})`,
                      }}
                      className={`flex h-8 items-center justify-center rounded text-[9px] font-semibold transition ${
                        val > 0.35 ? 'text-[#050816]' : 'text-slate-200'
                      } ${rIdx === selected ? 'ring-1 ring-violet-400' : ''}`}
                    >
                      {val.toFixed(2)}
                    </button>
                  ))}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Interactive Token-Aligned English -> Hindi Preview */}
      <div className="system-panel system-panel-violet flex flex-col justify-between rounded-2xl p-5 sm:p-6 lg:col-span-5">
        <div>
          <div className="mb-3 flex items-center gap-2">
            <Languages className="h-4 w-4 text-violet-300" />
            <h3 className="font-[family-name:var(--font-display)] text-sm font-bold tracking-[0.1em] text-white">
              EN → HI CROSS-ALIGNMENT
            </h3>
          </div>

          <div className="mb-4 flex flex-wrap gap-1.5">
            {TRANSLATION_PAIRS.map((p, i) => (
              <button
                key={i}
                type="button"
                onClick={() => {
                  setPairIdx(i);
                  setActiveWord(0);
                }}
                className={`rounded-md border px-2.5 py-1 font-mono text-[10px] transition ${
                  pairIdx === i
                    ? 'border-violet-400/65 bg-violet-600/25 text-white'
                    : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:text-slate-100'
                }`}
              >
                Sample {i + 1}
              </button>
            ))}
          </div>

          <div className="space-y-4">
            <div className="rounded-xl border border-cyan-400/25 bg-[#05091a] p-4">
              <p className="mb-2 font-mono text-[9px] tracking-[0.2em] text-cyan-400 uppercase">
                HOVER OR TAP ENGLISH TOKEN
              </p>
              <div className="flex flex-wrap gap-2">
                {pair.en.map((w, idx) => (
                  <button
                    key={w + idx}
                    type="button"
                    onMouseEnter={() => setActiveWord(idx)}
                    onClick={() => setActiveWord(idx)}
                    className={`rounded-lg border px-3 py-1.5 text-sm font-semibold transition ${
                      activeWord === idx
                        ? 'border-cyan-400 bg-cyan-500/25 text-white shadow-[0_0_16px_rgba(34,211,238,0.3)]'
                        : 'border-slate-700 bg-slate-900/70 text-slate-200'
                    }`}
                  >
                    {w}
                  </button>
                ))}
              </div>
            </div>

            <div className="text-center font-mono text-[10px] tracking-[0.2em] text-violet-300">
              ↓ CROSS-ATTENTION ALIGNMENT ↓
            </div>

            <div className="rounded-xl border border-violet-400/35 bg-[#0a0c26] p-4">
              <p className="mb-2 font-mono text-[9px] tracking-[0.2em] text-violet-300 uppercase">
                HINDI (DEVANAGARI)
              </p>
              <div className="flex flex-wrap gap-2">
                {pair.hi.map((w, hiIdx) => {
                  const matchedEn = activeWord !== null && pair.map[activeWord] === hiIdx;
                  return (
                    <span
                      key={w + hiIdx}
                      lang="hi"
                      style={{ fontFamily: '"Noto Sans Devanagari", "Inter", sans-serif' }}
                      className={`rounded-lg border px-3 py-1.5 text-base font-semibold transition ${
                        matchedEn
                          ? 'border-violet-400 bg-violet-600/35 text-white shadow-[0_0_18px_rgba(147,51,234,0.45)]'
                          : 'border-slate-800 bg-slate-950/60 text-slate-300'
                      }`}
                    >
                      {w}
                    </span>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        <p className="mt-4 text-[11px] text-slate-400">
          Illustrative interactive alignment showing encoder–decoder word mapping without calling an external translation API.
        </p>
      </div>
    </div>
  );
}
