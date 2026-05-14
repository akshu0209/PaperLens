import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Link from 'next/link';

const STEPS = [
  { id: 'receive', label: 'Paper received', icon: '📥', duration: 800 },
  { id: 'read', label: 'Reading content', icon: '👁', duration: 1500 },
  { id: 'ideas', label: 'Finding key ideas', icon: '💡', duration: 2000 },
  { id: 'math', label: 'Explaining math', icon: '∑', duration: 2000 },
  { id: 'mindmap', label: 'Creating mind map', icon: '🕸', duration: 1500 },
  { id: 'summary', label: 'Preparing visual summary', icon: '✨', duration: 1000 },
];

export default function Analyzing() {
  const router = useRouter();
  const { id } = router.query;
  const [status, setStatus] = useState('pending');
  const [activeStep, setActiveStep] = useState(0);
  const [completedSteps, setCompletedSteps] = useState([]);
  const [error, setError] = useState('');
  const [dots, setDots] = useState('');
  const pollRef = useRef(null);
  const stepRef = useRef(null);

  // Animate dots
  useEffect(() => {
    const interval = setInterval(() => {
      setDots(d => d.length >= 3 ? '' : d + '.');
    }, 400);
    return () => clearInterval(interval);
  }, []);

  // Animate steps
  useEffect(() => {
    if (status === 'completed' || status === 'failed') return;

    let stepIndex = 0;
    const advanceStep = () => {
      if (stepIndex < STEPS.length - 1) {
        setCompletedSteps(prev => [...prev, STEPS[stepIndex].id]);
        stepIndex++;
        setActiveStep(stepIndex);
        stepRef.current = setTimeout(advanceStep, STEPS[stepIndex].duration);
      }
    };

    stepRef.current = setTimeout(advanceStep, STEPS[0].duration);
    return () => clearTimeout(stepRef.current);
  }, [status]);

  // Poll for status
  useEffect(() => {
    if (!id) return;

    const poll = async () => {
      try {
        const res = await fetch(`/api/status?id=${id}`);
        const data = await res.json();

        if (!res.ok) {
          setError(data.error || 'Failed to check status');
          return;
        }

        setStatus(data.status);

        if (data.status === 'completed') {
          clearInterval(pollRef.current);
          // Complete all steps visually
          setCompletedSteps(STEPS.map(s => s.id));
          setActiveStep(STEPS.length);
          // Navigate after brief delay
          setTimeout(() => {
            router.push(`/result/${id}`);
          }, 1200);
        } else if (data.status === 'failed') {
          clearInterval(pollRef.current);
          setError(data.error || 'Analysis failed');
        }
      } catch (err) {
        console.error('Poll error:', err);
      }
    };

    poll();
    pollRef.current = setInterval(poll, 2500);
    return () => clearInterval(pollRef.current);
  }, [id, router]);

  const handleRetry = async () => {
    setError('');
    setStatus('pending');
    setCompletedSteps([]);
    setActiveStep(0);

    const res = await fetch('/api/retry', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    });
    if (res.ok) {
      pollRef.current = setInterval(async () => {
        const r = await fetch(`/api/status?id=${id}`);
        const d = await r.json();
        setStatus(d.status);
        if (d.status === 'completed') {
          clearInterval(pollRef.current);
          router.push(`/result/${id}`);
        }
      }, 2500);
    }
  };

  return (
    <>
      <Head>
        <title>Analyzing Paper — PaperLens AI</title>
      </Head>

      <div className="min-h-screen bg-[#060609] flex flex-col items-center justify-center px-4 relative overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] opacity-10 rounded-full"
            style={{ background: 'radial-gradient(circle, #4f46e5 0%, transparent 70%)' }} />
          {/* Scanning line */}
          {status !== 'failed' && (
            <div className="absolute left-0 right-0 h-px opacity-30"
              style={{
                background: 'linear-gradient(90deg, transparent, #6366f1, transparent)',
                animation: 'scan 3s linear infinite',
                top: '50%',
              }} />
          )}
        </div>

        {/* Back link */}
        <Link href="/" className="absolute top-6 left-6 text-sm text-white/30 hover:text-white/60 transition-colors font-body">
          ← Back
        </Link>

        <div className="relative z-10 w-full max-w-md">
          {/* Logo */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 mb-4">
              <div className="text-2xl">🔬</div>
              <span className="font-display font-bold text-xl text-white">PaperLens</span>
            </div>
          </div>

          {status === 'failed' ? (
            /* Error state */
            <div className="text-center">
              <div className="text-5xl mb-4">⚠️</div>
              <h2 className="font-display text-2xl font-bold text-white mb-2">Analysis Failed</h2>
              <p className="text-white/40 text-sm mb-6 font-body">{error || 'Something went wrong during analysis'}</p>
              <div className="flex gap-3 justify-center">
                <button onClick={handleRetry}
                  className="px-6 py-3 rounded-xl text-sm font-medium text-white transition-all"
                  style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', boxShadow: '0 0 20px rgba(99,102,241,0.3)' }}>
                  Retry Analysis
                </button>
                <Link href="/"
                  className="px-6 py-3 rounded-xl text-sm font-medium text-white/60 border border-white/10 hover:border-white/20 transition-all">
                  Start Over
                </Link>
              </div>
            </div>
          ) : (
            /* Processing state */
            <>
              {/* Animated orb */}
              <div className="flex justify-center mb-10">
                <div className="relative">
                  <div className="w-24 h-24 rounded-full flex items-center justify-center relative"
                    style={{ background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.3)' }}>
                    {/* Orbiting dots */}
                    <div className="absolute inset-0 rounded-full" style={{ animation: 'spin 3s linear infinite' }}>
                      <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-indigo-400" />
                    </div>
                    <div className="absolute inset-0 rounded-full" style={{ animation: 'spin 5s linear infinite reverse' }}>
                      <div className="absolute bottom-0 right-0 w-1.5 h-1.5 rounded-full bg-purple-400" />
                    </div>
                    <span className="text-3xl">🔬</span>
                  </div>

                  {/* Glow rings */}
                  <div className="absolute inset-0 rounded-full animate-ping opacity-10"
                    style={{ background: 'rgba(99,102,241,0.5)' }} />
                </div>
              </div>

              <div className="text-center mb-8">
                <h2 className="font-display text-2xl font-bold text-white mb-1">
                  Analyzing{dots}
                </h2>
                <p className="text-white/40 text-sm font-body">
                  {STEPS[Math.min(activeStep, STEPS.length - 1)]?.label}
                </p>
              </div>

              {/* Steps */}
              <div className="space-y-2.5">
                {STEPS.map((step, idx) => {
                  const isDone = completedSteps.includes(step.id);
                  const isActive = idx === activeStep && !isDone;

                  return (
                    <div key={step.id}
                      className="flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-500"
                      style={{
                        background: isDone ? 'rgba(52,211,153,0.08)' : isActive ? 'rgba(99,102,241,0.1)' : 'rgba(255,255,255,0.02)',
                        border: isDone ? '1px solid rgba(52,211,153,0.2)' : isActive ? '1px solid rgba(99,102,241,0.3)' : '1px solid rgba(255,255,255,0.04)',
                        opacity: idx > activeStep + 1 ? 0.3 : 1,
                      }}>
                      <div className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 text-xs"
                        style={{
                          background: isDone ? 'rgba(52,211,153,0.2)' : isActive ? 'rgba(99,102,241,0.3)' : 'rgba(255,255,255,0.05)',
                        }}>
                        {isDone ? '✓' : isActive ? <span className="animate-pulse">{step.icon}</span> : step.icon}
                      </div>
                      <span className="text-sm font-body"
                        style={{ color: isDone ? '#34d399' : isActive ? '#a5b4fc' : 'rgba(255,255,255,0.3)' }}>
                        {step.label}
                      </span>
                      {isActive && (
                        <div className="ml-auto flex gap-1">
                          {[0, 1, 2].map(i => (
                            <div key={i} className="w-1 h-1 rounded-full bg-indigo-400"
                              style={{ animation: `pulse 1.2s ease-in-out ${i * 0.2}s infinite` }} />
                          ))}
                        </div>
                      )}
                      {isDone && <div className="ml-auto text-emerald-400 text-xs">✓</div>}
                    </div>
                  );
                })}
              </div>

              <p className="text-center text-xs text-white/20 mt-6 font-mono">ID: {id}</p>
            </>
          )}
        </div>
      </div>
    </>
  );
}
