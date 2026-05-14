import Head from 'next/head';
import Link from 'next/link';

export default function Demo() {
  return (
    <>
      <Head>
        <title>PaperLens AI — Demo</title>
      </Head>
      <div className="min-h-screen bg-[#060609] flex items-center justify-center px-4">
        <div className="text-center">
          <div className="text-5xl mb-4">🔬</div>
          <h1 className="font-display text-3xl font-bold text-white mb-2">PaperLens AI</h1>
          <p className="text-white/40 mb-6">Demo mode — full app requires PostgreSQL + Anthropic API key</p>
          <Link href="/" className="px-6 py-3 rounded-xl text-white text-sm"
            style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}>
            Go to App →
          </Link>
        </div>
      </div>
    </>
  );
}
