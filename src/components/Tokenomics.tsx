'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import TiltCard from '@/components/ui/TiltCard';
import LevelSection from '@/components/cake/LevelSection';

gsap.registerPlugin(useGSAP, ScrollTrigger);

interface TokenMetrics {
  totalSupply?: string;
  circulatingSupply?: string;
  burnedSupply?: string;
}

const BUY_TAX = 3;
const SELL_TAX = 5;

const formatNumber = (numValue: number): string => {
  if (numValue >= 1_000_000_000_000) return (numValue / 1_000_000_000_000).toFixed(2) + 'T';
  if (numValue >= 1_000_000_000) return (numValue / 1_000_000_000).toFixed(2) + 'B';
  if (numValue >= 1_000_000) return (numValue / 1_000_000).toFixed(2) + 'M';
  if (numValue >= 1_000) return (numValue / 1_000).toFixed(2) + 'K';
  return numValue.toFixed(0);
};

/** Counts up from 0 to `value` the first time it scrolls into view. */
function Counter({ value, loading }: { value?: string; loading: boolean }) {
  const el = useRef<HTMLSpanElement>(null);
  useGSAP(
    () => {
      if (loading || !el.current) return;
      const target = parseFloat(value ?? '0') || 0;
      const obj = { v: 0 };
      gsap.to(obj, {
        v: target,
        duration: 2,
        ease: 'power3.out',
        scrollTrigger: { trigger: el.current, start: 'top 90%' },
        onUpdate: () => {
          if (el.current) el.current.textContent = formatNumber(obj.v);
        },
      });
    },
    { dependencies: [value, loading] }
  );
  return <span ref={el}>{loading ? '…' : '0'}</span>;
}

const STATS: { key: keyof TokenMetrics; label: string; emoji: string }[] = [
  { key: 'totalSupply', label: 'Total Supply', emoji: '🎂' },
  { key: 'burnedSupply', label: 'Burned', emoji: '🔥' },
  { key: 'circulatingSupply', label: 'Circulating Supply', emoji: '🔄' },
];

export default function Tokenomics() {
  const [metrics, setMetrics] = useState<TokenMetrics>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTokenMetrics = async () => {
      try {
        const response = await fetch('/api/token-metrics');
        if (!response.ok) throw new Error('Failed to fetch token metrics');
        const data = await response.json();
        setMetrics({
          totalSupply: data.totalSupply,
          circulatingSupply: data.circulatingSupply,
          burnedSupply: data.burnedSupply,
        });
      } catch (err) {
        console.error('Error fetching token metrics:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchTokenMetrics();
  }, []);

  return (
    <LevelSection id="tokenomics" level={2}>
      <div className="flex flex-col items-center text-center md:items-start md:text-left">
        <p className="font-bold text-amber-900/80">Simple, sweet and baked on BNB Chain.</p>

        <div className="mt-5 grid w-full grid-cols-3 gap-2 @xs:gap-3">
          {STATS.map((s) => (
            <TiltCard key={s.key} className="rounded-2xl border-2 border-b-[6px] border-r-[6px] border-amber-950 bg-amber-700 px-2 py-5 text-center text-white shadow-xl">
              <div className="text-2xl @xs:text-3xl [transform:translateZ(40px)]">{s.emoji}</div>
              <p className="mt-2 text-[10px] font-bold uppercase leading-tight tracking-wider text-yellow-200 @xs:text-[11px] [transform:translateZ(25px)]">{s.label}</p>
              <h2 className="font-[family-name:var(--font-chewy)] text-xl @xs:text-2xl @sm:text-3xl [transform:translateZ(35px)]">
                <Counter value={metrics[s.key]} loading={loading} />
              </h2>
            </TiltCard>
          ))}
        </div>

        <div className="mt-5 flex w-full flex-col gap-3 text-amber-950 @xs:flex-row">
          <div className="flex flex-1 flex-col items-center rounded-2xl border-2 border-dashed border-amber-800 bg-white/50 px-6 py-3">
            <h1 className="text-3xl text-amber-800">{BUY_TAX}/{SELL_TAX}%</h1>
            <p className="font-bold">BUY/SELL TAX</p>
          </div>
          <div className="flex flex-1 flex-col items-center rounded-2xl border-2 border-dashed border-amber-800 bg-white/50 px-6 py-3">
            <h1 className="text-3xl text-amber-800">$CAKE</h1>
            <p className="font-bold">REWARDS</p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap justify-center gap-3 md:justify-start">
          <Link href="https://www.firescreener.com/bsc/0x8489c022a10a8d2a65eb5aF2b0E4aE0191e7916D" target="_blank" className="btn-3d btn-dark">
            <Image src="/images/firescreener-logo.webp" alt="Firescreener logo" width={300} height={300} className="h-auto w-6" />
            <span className="text-xl">FireScreener</span>
          </Link>
          <Link href="https://bscscan.com/token/0x8489c022a10a8d2a65eb5aF2b0E4aE0191e7916D" target="_blank" className="btn-3d btn-dark">
            <Image src="/images/bscscan-logo.webp" alt="BSCScan logo" width={300} height={300} className="h-auto w-6" />
            <span className="text-xl">BSCScan</span>
          </Link>
        </div>
      </div>
    </LevelSection>
  );
}
