'use client';

import TiltCard from '@/components/ui/TiltCard';
import LevelSection from '@/components/cake/LevelSection';

const TICKER = ['$CCT', 'EARN $CAKE', 'HOLD & CHILL', 'CATS LOVE CAKE', 'BNB CHAIN', 'WAGMI', 'NOM NOM NOM'];

export default function About() {
  return (
    <>
      {/* ticker */}
      <div className="relative z-10 -rotate-2 overflow-hidden border-y-4 border-black bg-yellow-400 py-3 text-black">
        <div className="animate-marquee flex w-max gap-8 whitespace-nowrap font-[family-name:var(--font-chewy)] text-2xl">
          {[...TICKER, ...TICKER, ...TICKER, ...TICKER].map((t, i) => (
            <span key={i} className="flex items-center gap-8">
              {t} <span>🍰</span>
            </span>
          ))}
        </div>
      </div>

      <LevelSection id="about" level={1}>
        <TiltCard max={4} className="text-center md:text-left">
          <h3 className="mb-4 font-[family-name:var(--font-chewy)] text-4xl leading-tight md:text-5xl [transform:translateZ(30px)]">
            EVERYONE LOVES CAKE. EVEN THE CATS 🐱
          </h3>
          <p className="pb-6 text-amber-950/80 md:text-lg [transform:translateZ(15px)]">
            Built for meme lovers and community believers, it turns playful chaos into shared hype. Everyone loves cake. Even the cats.
            With endless meme energy and a fun spirit, CatCake is more than a token; it is the sweet movement.
          </p>
          <a href="#howtobuy" className="btn-3d btn-lg btn-shine [transform:translateZ(25px)]">
            APE IN TO LOVE
          </a>
        </TiltCard>
      </LevelSection>
    </>
  );
}
