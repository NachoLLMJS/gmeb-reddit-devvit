import './index.css';

import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { navigateTo } from '@devvit/web/client';
import type { InitResponse, VerifyResponse } from '../shared/api';

type Status =
  | 'loading'
  | 'preview'
  | 'ready'
  | 'checking'
  | 'eligible'
  | 'not-found'
  | 'error';

export const App = () => {
  const [identity, setIdentity] = useState<InitResponse | null>(null);
  const [result, setResult] = useState<VerifyResponse | null>(null);
  const [status, setStatus] = useState<Status>('loading');

  useEffect(() => {
    void fetch('/api/init')
      .then(async (response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return (await response.json()) as InitResponse;
      })
      .then((data) => {
        setIdentity(data);
        setStatus(data.authenticated ? 'ready' : 'error');
      })
      .catch(() => setStatus('preview'));
  }, []);

  const verify = async () => {
    setStatus('checking');
    setResult(null);
    try {
      const response = await fetch('/api/verify', { method: 'POST' });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = (await response.json()) as VerifyResponse;
      setResult(data);
      setStatus(data.eligible ? 'eligible' : 'not-found');
    } catch {
      setStatus('error');
    }
  };

  const headline = {
    loading: 'Reading your Reddit identity…',
    preview: 'UI preview — open the Reddit playtest for live verification',
    ready: 'Ready to check your comments',
    checking: 'Checking recent Reddit comments…',
    eligible: 'WallStreetBets comment found',
    'not-found': 'No comment found in the checked history',
    error: 'Reddit verification unavailable',
  }[status];

  return (
    <main className="min-h-screen bg-[#090a08] p-4 text-[#f4f0df] sm:p-8">
      <section className="mx-auto flex min-h-[85vh] max-w-3xl flex-col justify-between border border-[#33382d] bg-[#12140f] p-6 shadow-[8px_8px_0_#c7ff2e] sm:p-10">
        <header className="flex items-center justify-between border-b border-[#33382d] pb-5">
          <strong className="text-2xl tracking-[-0.08em]">GMEB</strong>
          <span className="text-xs tracking-[0.2em] text-[#c7ff2e]">
            {status === 'preview' ? 'UI PREVIEW' : 'REDDIT PROOF'}
          </span>
        </header>

        <div className="py-12">
          <p className="mb-3 text-xs tracking-[0.2em] text-[#9ca58d]">SIGNED IN AS</p>
          <h1 className="text-4xl font-black uppercase leading-none sm:text-6xl">
            {identity?.username ? `u/${identity.username}` : status === 'preview' ? 'GMEB VERIFIER' : 'Reddit user'}
          </h1>
          <p className="mt-8 max-w-xl text-lg text-[#c9cdbf]">{headline}</p>

          {result && (
            <div className="mt-8 border-l-4 border-[#c7ff2e] bg-[#1a1d16] p-5 text-sm">
              <p>COMMENTS CHECKED / {result.checked}</p>
              <p>SUBREDDIT / {result.proof ? `r/${result.proof.subreddit}` : 'NOT FOUND'}</p>
              {result.proof && (
                <button
                  className="mt-4 text-[#c7ff2e] underline"
                  onClick={() => navigateTo(`https://www.reddit.com${result.proof?.permalink}`)}
                >
                  VIEW MATCHING COMMENT
                </button>
              )}
            </div>
          )}
        </div>

        <footer>
          <button
            className="w-full bg-[#c7ff2e] px-6 py-4 font-black uppercase text-black disabled:cursor-not-allowed disabled:bg-[#495039]"
            disabled={!identity?.authenticated || status === 'checking' || status === 'loading'}
            onClick={() => void verify()}
          >
            {status === 'checking' ? 'CHECKING…' : 'VERIFY r/WALLSTREETBETS COMMENT'}
          </button>
          <p className="mt-4 text-xs leading-5 text-[#7f8873]">
            {status === 'preview'
              ? 'Vercel displays the interface only. Reddit identity and comment access run exclusively inside the Devvit app.'
              : 'Preliminary proof only. This does not reserve or authorize an on-chain GMEB claim.'}
          </p>
        </footer>
      </section>
    </main>
  );
};

createRoot(document.getElementById('root')!).render(<App />);
