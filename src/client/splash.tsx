import './index.css';

import { context, requestExpandedMode } from '@devvit/web/client';
import { createRoot } from 'react-dom/client';

export const Splash = () => (
  <main className="min-h-screen bg-[#090a08] p-3 text-[#f4f0df]">
    <section className="flex min-h-screen flex-col justify-between border border-[#33382d] bg-[#12140f] p-6">
      <div className="flex items-center justify-between">
        <strong className="text-2xl tracking-[-0.08em]">GMEB</strong>
        <span className="text-xs tracking-[0.2em] text-[#c7ff2e]">REDDIT PROOF</span>
      </div>
      <div>
        <p className="mb-3 text-xs tracking-[0.2em] text-[#9ca58d]">
          {context.username ? `u/${context.username}` : 'LOG IN TO REDDIT'}
        </p>
        <h1 className="text-4xl font-black uppercase leading-none">
          Prove your WallStreetBets comment.
        </h1>
      </div>
      <button
        className="w-full bg-[#c7ff2e] px-5 py-4 font-black uppercase text-black"
        onClick={(event) => requestExpandedMode(event.nativeEvent, 'game')}
      >
        OPEN VERIFIER
      </button>
    </section>
  </main>
);

createRoot(document.getElementById('root')!).render(<Splash />);
