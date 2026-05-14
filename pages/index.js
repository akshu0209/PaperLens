import { useState, useRef, useCallback } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';

const TABS = ['text', 'pdf', 'url'];

const TAB_LABELS = {
  text: { icon: '✦', label: 'Paste Text' },
  pdf: { icon: '⬡', label: 'Upload PDF' },
  url: { icon: '◎', label: 'Paper URL' },
};

const EXAMPLE_PAPERS = [
  { title: 'Attention Is All You Need', url: 'https://arxiv.org/abs/1706.03762' },
  { title: 'BERT: Pre-training of Deep Bidirectional Transformers', url: 'https://arxiv.org/abs/1810.04805' },
  { title: 'GPT-4 Technical Report', url: 'https://arxiv.org/abs/2303.08774' },
];

export default function Home() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('text');
  const [content, setContent] = useState('');
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [pdfFile, setPdfFile] = useState(null);
  const [pdfBase64, setPdfBase64] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const fileRef = useRef();

  const handleFileSelect = useCallback(async (file) => {
    if (!file || file.type !== 'application/pdf') {
      setError('Please upload a PDF file');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('PDF must be under 10MB');
      return;
    }
    setPdfFile(file);
    setError('');
    // Convert to base64
    const reader = new FileReader();
    reader.onload = (e) => {
      const base64 = e.target.result.split(',')[1];
      setPdfBase64(base64);
    };
    reader.readAsDataURL(file);
    if (!title) setTitle(file.name.replace('.pdf', '').replace(/-|_/g, ' '));
  }, [title]);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    handleFileSelect(file);
  }, [handleFileSelect]);

  const handleSubmit = async () => {
    setError('');
    setLoading(true);

    try {
      let body = { inputType: activeTab, title };

      if (activeTab === 'text') {
        if (!content.trim()) throw new Error('Please paste some paper content');
        body.content = content;
      } else if (activeTab === 'url') {
        if (!url.trim()) throw new Error('Please enter a paper URL');
        body.url = url.trim();
      } else if (activeTab === 'pdf') {
        if (!pdfBase64) throw new Error('Please upload a PDF file');
        body.pdfBase64 = pdfBase64;
      }

      const res = await fetch('/api/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to submit');

      router.push(`/analyzing/${data.analysisId}`);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <>
      <Head>
        <title>PaperLens AI — See Research Papers Clearly</title>
        <meta name="description" content="Upload or paste a research paper and get a beautiful visual explanation in seconds." />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🔬</text></svg>" />
      </Head>

      <div className="min-h-screen relative overflow-hidden">
        {/* Background */}
        <div className="fixed inset-0 bg-[#060609]">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[600px] opacity-20"
            style={{ background: 'radial-gradient(ellipse at center, #4f46e5 0%, #312e81 40%, transparent 70%)' }} />
          <div className="absolute bottom-0 right-0 w-[500px] h-[400px] opacity-10"
            style={{ background: 'radial-gradient(ellipse at center, #7c3aed 0%, transparent 70%)' }} />

          {/* Grid */}
          <div className="absolute inset-0 opacity-[0.04]"
            style={{
              backgroundImage: `linear-gradient(rgba(99,102,241,1) 1px, transparent 1px), linear-gradient(90deg, rgba(99,102,241,1) 1px, transparent 1px)`,
              backgroundSize: '60px 60px'
            }} />

          {/* Floating orbs */}
          <div className="absolute top-1/4 left-1/4 w-2 h-2 rounded-full bg-indigo-400 opacity-60" style={{ animation: 'float 5s ease-in-out infinite' }} />
          <div className="absolute top-1/3 right-1/3 w-1 h-1 rounded-full bg-purple-400 opacity-40" style={{ animation: 'float 7s ease-in-out infinite 1s' }} />
          <div className="absolute bottom-1/4 left-1/3 w-1.5 h-1.5 rounded-full bg-indigo-300 opacity-50" style={{ animation: 'float 6s ease-in-out infinite 2s' }} />
        </div>

        <div className="relative z-10 min-h-screen flex flex-col">
          {/* Nav */}
          <nav className="flex items-center justify-between px-8 py-5">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center text-sm"
                style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}>🔬</div>
              <span className="font-display font-bold text-lg tracking-tight text-white">PaperLens</span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 font-mono">AI</span>
            </div>
            <div className="text-sm text-white/30 hidden sm:block font-body">
              Research → Clarity
            </div>
          </nav>

          {/* Hero */}
          <main className="flex-1 flex flex-col items-center justify-center px-4 py-12">
            <div className="w-full max-w-2xl">
              {/* Hero text */}
              <div className="text-center mb-12">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-mono mb-6"
                  style={{ background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.25)', color: '#a5b4fc' }}>
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  AI-Powered Paper Analysis
                </div>

                <h1 className="font-display text-5xl sm:text-6xl font-black text-white leading-[1.05] mb-4">
                  See Research<br />
                  <span style={{
                    background: 'linear-gradient(135deg, #818cf8, #c084fc, #fb7185)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text'
                  }}>Papers Clearly</span>
                </h1>

                <p className="text-white/50 font-body text-lg max-w-md mx-auto leading-relaxed">
                  Paste, upload, or link a paper. Get a beautiful visual explanation with summaries, math, mind maps, and more.
                </p>
              </div>

              {/* Main card */}
              <div className="rounded-2xl overflow-hidden"
                style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', backdropFilter: 'blur(20px)' }}>

                {/* Tab selector */}
                <div className="flex border-b" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
                  {TABS.map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      className="flex-1 flex items-center justify-center gap-2 py-3.5 text-sm font-body font-medium transition-all duration-200"
                      style={{
                        color: activeTab === tab ? '#a5b4fc' : 'rgba(255,255,255,0.35)',
                        background: activeTab === tab ? 'rgba(99,102,241,0.1)' : 'transparent',
                        borderBottom: activeTab === tab ? '2px solid #6366f1' : '2px solid transparent',
                      }}
                    >
                      <span className="text-base">{TAB_LABELS[tab].icon}</span>
                      <span className="hidden sm:inline">{TAB_LABELS[tab].label}</span>
                      <span className="sm:hidden">{tab.toUpperCase()}</span>
                    </button>
                  ))}
                </div>

                <div className="p-6 space-y-4">
                  {/* Title field */}
                  <div>
                    <label className="block text-xs font-mono text-white/40 mb-1.5 uppercase tracking-wider">Paper Title (optional)</label>
                    <input
                      type="text"
                      value={title}
                      onChange={e => setTitle(e.target.value)}
                      placeholder="Leave blank to auto-detect..."
                      className="w-full px-4 py-2.5 rounded-xl text-sm font-body text-white placeholder-white/20 outline-none transition-all"
                      style={{
                        background: 'rgba(255,255,255,0.04)',
                        border: '1px solid rgba(255,255,255,0.08)',
                      }}
                      onFocus={e => e.target.style.borderColor = 'rgba(99,102,241,0.5)'}
                      onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.08)'}
                    />
                  </div>

                  {/* Text tab */}
                  {activeTab === 'text' && (
                    <div>
                      <label className="block text-xs font-mono text-white/40 mb-1.5 uppercase tracking-wider">Paper Abstract or Content</label>
                      <textarea
                        value={content}
                        onChange={e => setContent(e.target.value)}
                        placeholder="Paste the abstract, introduction, or full paper text here..."
                        rows={8}
                        className="w-full px-4 py-3 rounded-xl text-sm font-body text-white placeholder-white/20 outline-none transition-all resize-none leading-relaxed"
                        style={{
                          background: 'rgba(255,255,255,0.04)',
                          border: '1px solid rgba(255,255,255,0.08)',
                        }}
                        onFocus={e => e.target.style.borderColor = 'rgba(99,102,241,0.5)'}
                        onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.08)'}
                      />
                      <div className="mt-1.5 flex justify-between">
                        <span className="text-xs text-white/20 font-mono">{content.length} chars</span>
                        <span className="text-xs text-white/20 font-mono">min 100 chars</span>
                      </div>
                    </div>
                  )}

                  {/* PDF tab */}
                  {activeTab === 'pdf' && (
                    <div>
                      <label className="block text-xs font-mono text-white/40 mb-1.5 uppercase tracking-wider">Upload PDF</label>
                      <div
                        className="relative rounded-xl border-2 border-dashed transition-all cursor-pointer"
                        style={{
                          borderColor: dragOver ? '#6366f1' : 'rgba(255,255,255,0.1)',
                          background: dragOver ? 'rgba(99,102,241,0.08)' : 'rgba(255,255,255,0.02)',
                          padding: '2rem',
                        }}
                        onDragOver={e => { e.preventDefault(); setDragOver(true); }}
                        onDragLeave={() => setDragOver(false)}
                        onDrop={handleDrop}
                        onClick={() => fileRef.current?.click()}
                      >
                        <input ref={fileRef} type="file" accept=".pdf" className="hidden"
                          onChange={e => handleFileSelect(e.target.files[0])} />

                        {pdfFile ? (
                          <div className="text-center">
                            <div className="text-3xl mb-2">📄</div>
                            <div className="text-sm font-medium text-white">{pdfFile.name}</div>
                            <div className="text-xs text-white/40 mt-1">{(pdfFile.size / 1024 / 1024).toFixed(2)} MB</div>
                            <button className="mt-3 text-xs text-indigo-400 hover:text-indigo-300" onClick={e => { e.stopPropagation(); setPdfFile(null); setPdfBase64(''); }}>
                              Remove
                            </button>
                          </div>
                        ) : (
                          <div className="text-center">
                            <div className="text-4xl mb-3 opacity-40">⬡</div>
                            <div className="text-sm text-white/50">Drop PDF here or click to browse</div>
                            <div className="text-xs text-white/25 mt-1">Max 10MB</div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* URL tab */}
                  {activeTab === 'url' && (
                    <div>
                      <label className="block text-xs font-mono text-white/40 mb-1.5 uppercase tracking-wider">Paper URL</label>
                      <input
                        type="url"
                        value={url}
                        onChange={e => setUrl(e.target.value)}
                        placeholder="https://arxiv.org/abs/2303.08774"
                        className="w-full px-4 py-3 rounded-xl text-sm font-mono text-white placeholder-white/20 outline-none transition-all"
                        style={{
                          background: 'rgba(255,255,255,0.04)',
                          border: '1px solid rgba(255,255,255,0.08)',
                        }}
                        onFocus={e => e.target.style.borderColor = 'rgba(99,102,241,0.5)'}
                        onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.08)'}
                      />
                      {/* Example papers */}
                      <div className="mt-3">
                        <div className="text-xs text-white/30 mb-2 font-mono">Try an example:</div>
                        <div className="space-y-1">
                          {EXAMPLE_PAPERS.map(paper => (
                            <button key={paper.url}
                              onClick={() => { setUrl(paper.url); setTitle(paper.title); }}
                              className="block w-full text-left px-3 py-2 rounded-lg text-xs text-indigo-300/70 hover:text-indigo-300 hover:bg-indigo-500/10 transition-all font-body">
                              → {paper.title}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Error */}
                  {error && (
                    <div className="px-4 py-3 rounded-xl text-sm text-rose-300 font-body"
                      style={{ background: 'rgba(251,113,133,0.1)', border: '1px solid rgba(251,113,133,0.2)' }}>
                      ⚠ {error}
                    </div>
                  )}

                  {/* Submit button */}
                  <button
                    onClick={handleSubmit}
                    disabled={loading}
                    className="w-full py-4 rounded-xl font-display font-bold text-base text-white transition-all duration-200 relative overflow-hidden"
                    style={{
                      background: loading ? 'rgba(99,102,241,0.4)' : 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                      boxShadow: loading ? 'none' : '0 0 30px rgba(99,102,241,0.4)',
                      cursor: loading ? 'not-allowed' : 'pointer',
                    }}
                  >
                    {loading ? (
                      <span className="flex items-center justify-center gap-2">
                        <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Submitting...
                      </span>
                    ) : (
                      <span>Analyze Paper →</span>
                    )}
                  </button>
                </div>
              </div>

              {/* Footer note */}
              <p className="text-center text-xs text-white/20 mt-6 font-body">
                Powered by Claude AI · Built with Next.js + PostgreSQL
              </p>
            </div>
          </main>
        </div>
      </div>
    </>
  );
}
