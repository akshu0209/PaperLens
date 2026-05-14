import { useState } from 'react';

// Simple LaTeX-like rendering without external deps for the artifact
// In production, use react-katex or katex directly
function MathDisplay({ equation }) {
  if (!equation) return null;

  return (
    <div className="my-4 px-6 py-4 rounded-xl overflow-x-auto text-center"
      style={{ background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.2)' }}>
      <code className="text-indigo-300 text-lg font-mono tracking-wide">{equation}</code>
    </div>
  );
}

export default function MathSection({ math }) {
  const [expanded, setExpanded] = useState(true);

  if (!math) return null;

  return (
    <section className="rounded-2xl overflow-hidden"
      style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}>
      <div className="px-6 py-5 flex items-center gap-3 cursor-pointer"
        style={{ borderBottom: expanded ? '1px solid rgba(255,255,255,0.06)' : 'none' }}
        onClick={() => setExpanded(e => !e)}>
        <span className="text-xl">∑</span>
        <h2 className="font-display text-xl font-bold text-white flex-1">Math Made Simple</h2>
        <span className="text-white/30 text-sm transition-transform duration-200"
          style={{ display: 'inline-block', transform: expanded ? 'rotate(180deg)' : 'rotate(0)' }}>▾</span>
      </div>

      {expanded && (
        <div className="px-6 pb-6">
          {!math.hasEquations || !math.mainEquation ? (
            /* Empty state */
            <div className="flex flex-col items-center justify-center py-8 text-center"
              style={{ background: 'rgba(255,255,255,0.02)', borderRadius: '12px', border: '1px dashed rgba(255,255,255,0.08)' }}>
              <span className="text-3xl mb-3 opacity-40">📐</span>
              <p className="text-sm text-white/30 font-body">No major mathematical equation found in this paper.</p>
              <p className="text-xs text-white/20 font-body mt-1">This paper may be more conceptual or empirical in nature.</p>
            </div>
          ) : (
            <div className="space-y-5 pt-2">
              {/* Equation name */}
              <div>
                <span className="text-xs font-mono text-indigo-400/70 uppercase tracking-wider">Main Equation</span>
                <div className="text-sm font-medium text-white/70 mt-0.5">{math.equationName}</div>
              </div>

              {/* Display equation */}
              <MathDisplay equation={math.mainEquation} />

              {/* What it means */}
              <div className="p-4 rounded-xl"
                style={{ background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.15)' }}>
                <div className="text-xs font-mono text-indigo-400/60 uppercase tracking-wider mb-2">What it means</div>
                <p className="text-sm text-white/70 font-body leading-relaxed">{math.whatItMeans}</p>
              </div>

              {/* Symbol breakdown */}
              {math.symbolExplanations?.length > 0 && (
                <div>
                  <div className="text-xs font-mono text-white/30 uppercase tracking-wider mb-3">Symbol Breakdown</div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {math.symbolExplanations.map((s, i) => (
                      <div key={i} className="px-3 py-2 rounded-lg"
                        style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                        <code className="text-indigo-300 text-sm font-mono">{s.symbol}</code>
                        <p className="text-xs text-white/45 font-body mt-1">{s.meaning}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Step by step */}
              {math.stepByStep?.length > 0 && (
                <div>
                  <div className="text-xs font-mono text-white/30 uppercase tracking-wider mb-3">Step-by-Step</div>
                  <div className="space-y-2">
                    {math.stepByStep.map((step, i) => (
                      <div key={i} className="flex gap-3 items-start">
                        <div className="w-5 h-5 rounded flex items-center justify-center flex-shrink-0 text-xs font-mono mt-0.5"
                          style={{ background: 'rgba(99,102,241,0.2)', color: '#a5b4fc' }}>
                          {i + 1}
                        </div>
                        <p className="text-sm text-white/60 font-body leading-relaxed">{step}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Simple explanation */}
              {math.simpleExplanation && (
                <div className="p-4 rounded-xl"
                  style={{ background: 'rgba(251,191,36,0.08)', border: '1px solid rgba(251,191,36,0.2)' }}>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-sm">🎓</span>
                    <div className="text-xs font-mono text-amber-400/70 uppercase tracking-wider">Plain English</div>
                  </div>
                  <p className="text-sm text-white/70 font-body leading-relaxed italic">"{math.simpleExplanation}"</p>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
