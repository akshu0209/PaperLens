import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Link from 'next/link';
import MindMap from '../../components/MindMap';
import MathSection from '../../components/MathSection';

const DIFFICULTY_COLORS = {
  Beginner: { bg: 'rgba(52,211,153,0.15)', border: 'rgba(52,211,153,0.3)', text: '#34d399' },
  Intermediate: { bg: 'rgba(251,191,36,0.15)', border: 'rgba(251,191,36,0.3)', text: '#fbbf24' },
  Advanced: { bg: 'rgba(251,113,133,0.15)', border: 'rgba(251,113,133,0.3)', text: '#fb7185' },
};

const ICON_MAP = {
  target: '🎯', lightbulb: '💡', zap: '⚡', globe: '🌍', book: '📚',
  default: '✦',
};

const CHIP_COLORS = [
  'rgba(99,102,241,0.15)', 'rgba(139,92,246,0.15)', 'rgba(192,132,252,0.15)',
  'rgba(251,113,133,0.15)', 'rgba(251,191,36,0.15)', 'rgba(52,211,153,0.15)',
  'rgba(56,189,248,0.15)',
];
const CHIP_BORDERS = [
  'rgba(99,102,241,0.3)', 'rgba(139,92,246,0.3)', 'rgba(192,132,252,0.3)',
  'rgba(251,113,133,0.3)', 'rgba(251,191,36,0.3)', 'rgba(52,211,153,0.3)',
  'rgba(56,189,248,0.3)',
];
const CHIP_TEXTS = [
  '#a5b4fc', '#c084fc', '#e879f9', '#fb7185', '#fbbf24', '#34d399', '#38bdf8',
];

export default function ResultPage() {
  const router = useRouter();
  const { id } = router.query;
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    const fetchResult = async () => {
      try {
        const res = await fetch(`/api/status?id=${id}`);
        const d = await res.json();
        if (!res.ok || d.status !== 'completed') {
          if (d.status === 'failed') setError(d.error || 'Analysis failed');
          else router.push(`/analyzing/${id}`);
          return;
        }
        setData(d.result);
      } catch (e) {
        setError('Failed to load result');
      } finally {
        setLoading(false);
      }
    };
    fetchResult();
  }, [id, router]);

  if (loading) return <LoadingScreen />;
  if (error) return <ErrorScreen error={error} id={id} />;
  if (!data) return null;

  const diff = DIFFICULTY_COLORS[data.difficulty] || DIFFICULTY_COLORS.Intermediate;

  return (
    <>
      <Head>
        <title>{data.title || 'Result'} — PaperLens AI</title>
      </Head>

      <div className="min-h-screen bg-[#060609]">
        {/* Background */}
        <div className="fixed inset-0 pointer-events-none">
          <div className="absolute top-0 right-0 w-[600px] h-[400px] opacity-[0.07]"
            style={{ background: 'radial-gradient(ellipse at top right, #6366f1, transparent 70%)' }} />
          <div className="absolute bottom-0 left-0 w-[400px] h-[300px] opacity-[0.05]"
            style={{ background: 'radial-gradient(ellipse at bottom left, #8b5cf6, transparent 70%)' }} />
        </div>

        {/* Nav */}
        <nav className="sticky top-0 z-50 flex items-center justify-between px-6 py-4"
          style={{ background: 'rgba(6,6,9,0.8)', backdropFilter: 'blur(20px)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <Link href="/" className="flex items-center gap-2.5 hover:opacity-80 transition-opacity">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center text-sm"
              style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}>🔬</div>
            <span className="font-display font-bold text-white">PaperLens</span>
          </Link>

          <div className="flex items-center gap-3">
            <span className="text-xs text-white/30 font-mono hidden sm:block">#{id?.slice(0, 8)}</span>
            <Link href="/"
              className="px-4 py-2 rounded-lg text-xs font-medium text-white border border-white/10 hover:border-indigo-500/50 transition-all">
              + New Paper
            </Link>
          </div>
        </nav>

        <main className="relative z-10 max-w-5xl mx-auto px-4 py-10 space-y-8">

          {/* ── A. Summary Card ── */}
          <section className="rounded-2xl overflow-hidden"
            style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}>
            <div className="px-6 pt-6 pb-2 flex items-center gap-2">
              <span className="text-xs font-mono text-white/30 uppercase tracking-widest">Summary</span>
            </div>
            <div className="px-6 pb-6">
              <div className="flex flex-wrap items-center gap-2 mb-4">
                <span className="chip text-xs"
                  style={{ background: diff.bg, border: `1px solid ${diff.border}`, color: diff.text }}>
                  {data.difficulty}
                </span>
                <span className="chip text-xs"
                  style={{ background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.25)', color: '#a5b4fc' }}>
                  {data.category}
                </span>
              </div>

              <h1 className="font-display text-2xl sm:text-3xl font-bold text-white mb-3 leading-tight">
                {data.title}
              </h1>

              <p className="text-lg text-indigo-300/80 font-body italic mb-6 leading-relaxed">
                "{data.oneLiner}"
              </p>

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                  <div className="text-xs font-mono text-white/30 uppercase tracking-wider mb-2">Problem Solved</div>
                  <p className="text-sm text-white/70 font-body leading-relaxed">{data.problemSolved}</p>
                </div>
                <div className="p-4 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                  <div className="text-xs font-mono text-white/30 uppercase tracking-wider mb-2">Method Used</div>
                  <p className="text-sm text-white/70 font-body leading-relaxed">{data.methodUsed}</p>
                </div>
              </div>

              {data.abstract && (
                <div className="mt-4 p-4 rounded-xl" style={{ background: 'rgba(99,102,241,0.06)', border: '1px solid rgba(99,102,241,0.15)' }}>
                  <div className="text-xs font-mono text-indigo-400/60 uppercase tracking-wider mb-2">Abstract</div>
                  <p className="text-sm text-white/60 font-body leading-relaxed">{data.abstract}</p>
                </div>
              )}
            </div>
          </section>

          {/* ── B. Key Concepts ── */}
          <section className="rounded-2xl p-6"
            style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}>
            <div className="flex items-center gap-2 mb-5">
              <span className="text-lg">🧩</span>
              <h2 className="font-display text-xl font-bold text-white">Key Concepts</h2>
            </div>
            <div className="flex flex-wrap gap-2 mb-5">
              {data.keyConcepts?.map((c, i) => (
                <div key={i} className="group relative">
                  <span className="chip text-xs cursor-default"
                    style={{
                      background: CHIP_COLORS[i % CHIP_COLORS.length],
                      border: `1px solid ${CHIP_BORDERS[i % CHIP_BORDERS.length]}`,
                      color: CHIP_TEXTS[i % CHIP_TEXTS.length],
                    }}>
                    {c.term}
                  </span>
                  {/* Tooltip */}
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 px-3 py-2 rounded-lg text-xs text-white/80 font-body leading-relaxed opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-20"
                    style={{ background: '#1a1a2e', border: '1px solid rgba(99,102,241,0.3)', boxShadow: '0 8px 24px rgba(0,0,0,0.5)' }}>
                    {c.definition}
                  </div>
                </div>
              ))}
            </div>
            {/* Concept definitions */}
            <div className="grid sm:grid-cols-2 gap-3">
              {data.keyConcepts?.slice(0, 4).map((c, i) => (
                <div key={i} className="px-4 py-3 rounded-xl"
                  style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
                  <div className="text-xs font-mono mb-1" style={{ color: CHIP_TEXTS[i % CHIP_TEXTS.length] }}>{c.term}</div>
                  <div className="text-xs text-white/50 font-body leading-relaxed">{c.definition}</div>
                </div>
              ))}
            </div>
          </section>

          {/* ── C. Math Made Simple ── */}
          <MathSection math={data.mathSection} />

          {/* ── D. Paper Preview / Source ── */}
          <section className="rounded-2xl p-6"
            style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}>
            <div className="flex items-center gap-2 mb-5">
              <span className="text-lg">📄</span>
              <h2 className="font-display text-xl font-bold text-white">Paper Reference</h2>
            </div>
            <div className="flex flex-col sm:flex-row gap-4">
              {/* Mock paper card */}
              <div className="flex-1 p-5 rounded-xl"
                style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
                <div className="flex items-start gap-4">
                  <div className="w-12 h-16 rounded flex-shrink-0 flex items-center justify-center"
                    style={{ background: 'linear-gradient(160deg, #312e81, #1e1b4b)', border: '1px solid rgba(99,102,241,0.3)' }}>
                    <span className="text-xl">📃</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-white leading-tight mb-1 line-clamp-2">{data.title}</div>
                    <div className="text-xs text-white/40 font-body mb-3">{data.category} · {data.difficulty}</div>
                    <div className="flex flex-wrap gap-1">
                      {data.keyConcepts?.slice(0, 3).map((c, i) => (
                        <span key={i} className="text-xs px-2 py-0.5 rounded font-mono"
                          style={{ background: 'rgba(99,102,241,0.1)', color: '#a5b4fc' }}>
                          {c.term}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Links */}
              <div className="flex flex-col gap-2 justify-center">
                <a href={`https://arxiv.org/search/?query=${encodeURIComponent(data.title)}&searchtype=all`}
                  target="_blank" rel="noopener noreferrer"
                  className="px-5 py-2.5 rounded-xl text-sm font-medium text-white text-center transition-all hover:opacity-90"
                  style={{ background: 'rgba(99,102,241,0.2)', border: '1px solid rgba(99,102,241,0.4)' }}>
                  Search on arXiv →
                </a>
                <a href={`https://www.semanticscholar.org/search?q=${encodeURIComponent(data.title)}&sort=Relevance`}
                  target="_blank" rel="noopener noreferrer"
                  className="px-5 py-2.5 rounded-xl text-sm font-medium text-white/60 text-center transition-all hover:text-white"
                  style={{ border: '1px solid rgba(255,255,255,0.08)' }}>
                  Semantic Scholar →
                </a>
              </div>
            </div>
          </section>

          {/* ── E. Mind Map ── */}
          <section className="rounded-2xl p-6"
            style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}>
            <div className="flex items-center gap-2 mb-5">
              <span className="text-lg">🕸</span>
              <h2 className="font-display text-xl font-bold text-white">Mind Map</h2>
              <span className="text-xs text-white/30 font-body ml-auto">Click branches to expand</span>
            </div>
            <MindMap data={data.mindMap} />
          </section>

          {/* ── F. Learning Cards ── */}
          <section>
            <div className="flex items-center gap-2 mb-5">
              <span className="text-lg">🃏</span>
              <h2 className="font-display text-xl font-bold text-white">Learning Cards</h2>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {data.learningCards?.map((card, i) => (
                <div key={i} className="group p-5 rounded-2xl card-lift"
                  style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}>
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-8 h-8 rounded-xl flex items-center justify-center text-base"
                      style={{ background: `${card.color}20`, border: `1px solid ${card.color}40` }}>
                      {ICON_MAP[card.icon] || ICON_MAP.default}
                    </div>
                    <div className="w-1.5 h-1.5 rounded-full" style={{ background: card.color }} />
                  </div>
                  <div className="text-xs font-mono text-white/40 mb-2 uppercase tracking-wider">{card.question}</div>
                  <p className="text-sm text-white/75 font-body leading-relaxed">{card.answer}</p>
                </div>
              ))}
            </div>
          </section>

          {/* ── G. Related Topics ── */}
          <section className="rounded-2xl p-6"
            style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}>
            <div className="flex items-center gap-2 mb-5">
              <span className="text-lg">🔭</span>
              <h2 className="font-display text-xl font-bold text-white">Related Topics</h2>
              <span className="text-xs text-white/30 font-body ml-auto">Click to explore</span>
            </div>
            <div className="flex flex-wrap gap-3">
              {data.relatedTopics?.map((t, i) => (
                <a key={i}
                  href={`https://arxiv.org/search/?query=${encodeURIComponent(t.topic)}&searchtype=all`}
                  target="_blank" rel="noopener noreferrer"
                  className="group flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all hover:scale-105"
                  style={{
                    background: 'rgba(255,255,255,0.03)',
                    border: '1px solid rgba(255,255,255,0.08)',
                  }}
                  onMouseEnter={e => e.currentTarget.style.borderColor = CHIP_BORDERS[i % CHIP_BORDERS.length]}
                  onMouseLeave={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'}>
                  <span className="text-sm font-medium text-white/70 group-hover:text-white transition-colors font-body">
                    {t.topic}
                  </span>
                  <span className="text-xs text-indigo-400 opacity-0 group-hover:opacity-100 transition-opacity">→</span>
                </a>
              ))}
            </div>
            {/* Descriptions */}
            <div className="mt-4 grid sm:grid-cols-2 gap-2">
              {data.relatedTopics?.slice(0, 4).map((t, i) => (
                <div key={i} className="text-xs text-white/30 font-body">
                  <span style={{ color: CHIP_TEXTS[i % CHIP_TEXTS.length] }}>{t.topic}:</span> {t.description}
                </div>
              ))}
            </div>
          </section>

          {/* Footer */}
          <div className="text-center py-6 border-t border-white/5">
            <p className="text-xs text-white/20 font-mono mb-3">Analysis ID: {id}</p>
            <Link href="/"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-medium text-white transition-all"
              style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', boxShadow: '0 0 20px rgba(99,102,241,0.3)' }}>
              🔬 Analyze Another Paper
            </Link>
          </div>
        </main>
      </div>
    </>
  );
}

function LoadingScreen() {
  return (
    <div className="min-h-screen bg-[#060609] flex items-center justify-center">
      <div className="text-center">
        <div className="w-12 h-12 border-2 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin mx-auto mb-4" />
        <p className="text-white/40 text-sm font-body">Loading results...</p>
      </div>
    </div>
  );
}

function ErrorScreen({ error, id }) {
  return (
    <div className="min-h-screen bg-[#060609] flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="text-5xl mb-4">⚠️</div>
        <h2 className="font-display text-2xl font-bold text-white mb-2">Oops!</h2>
        <p className="text-white/40 text-sm mb-6 font-body">{error}</p>
        <div className="flex gap-3 justify-center">
          <Link href={`/analyzing/${id}`}
            className="px-6 py-3 rounded-xl text-sm font-medium text-white"
            style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}>
            Check Status
          </Link>
          <Link href="/"
            className="px-6 py-3 rounded-xl text-sm font-medium text-white/60 border border-white/10">
            Start Over
          </Link>
        </div>
      </div>
    </div>
  );
}
