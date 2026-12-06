'use client';

import { useEffect, useRef } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CheckCircle2, Circle } from 'lucide-react';
import TiltCard from '@/components/ui/TiltCard';
import LevelSection from '@/components/cake/LevelSection';
import { useQuests } from '@/store/quests';
import { floatText } from '@/lib/fx';

gsap.registerPlugin(useGSAP, ScrollTrigger);

type Step = {
  title: string;
  description: string;
  icon: string;
  alt: string;
  footer: string;
};

const steps: Step[] = [
  {
    title: 'ACQUIRE BNB',
    description: 'Ensure you have BNB in your wallet by transferring or purchasing it from an exchange.',
    icon: '/images/bnb-logo.png',
    alt: 'getting BNB of how to buy',
    footer: 'ACQUIRE',
  },
  {
    title: 'SWAP BNB FOR $CCT',
    description: 'Go to PancakeSwap, select BNB and $CCT, and execute the swap.',
    icon: '/images/cct-3d.png',
    alt: 'CCT Buy Explainer of how to buy',
    footer: 'SWAP',
  },
  {
    title: 'EARN $CAKE',
    description: 'Hold your $CCT tokens and watch your $CAKE rewards accumulate over time.',
    icon: '/images/cake-3d.png',
    alt: 'PancakeSwap Reward Explainer of how to buy',
    footer: 'EARN REWARD',
  },
];

export default function HowToBuy() {
  const root = useRef<HTMLDivElement>(null);
  const quests = useQuests((s) => s.quests);
  const completeQuest = useQuests((s) => s.completeQuest);

  // Load saved quest progress after mount (avoids SSR hydration mismatch),
  // and clear the old points/achievements save from earlier versions.
  useEffect(() => {
    useQuests.persist.rehydrate();
    localStorage.removeItem('catcake-game');
  }, []);
  const progress = quests.length / steps.length;

  useGSAP(
    () => {
      gsap.to('.quest-icon', { y: -8, rotate: 6, duration: 1.4, yoyo: true, repeat: -1, ease: 'sine.inOut', stagger: 0.3 });
    },
    { scope: root }
  );

  useGSAP(() => {
    gsap.to('.quest-progress', { width: `${progress * 100}%`, duration: 0.6, ease: 'power2.out' });
  }, { dependencies: [progress], scope: root });

  const onComplete = (i: number, e: React.MouseEvent) => {
    if (quests.includes(i)) return;
    completeQuest(i);
    floatText(e.clientX, e.clientY, 'Quest complete! ✅', '#b45309');
  };

  return (
    <LevelSection id="howtobuy" level={3}>
      <div ref={root} className="text-center md:text-left">
        <p className="mb-5 font-bold text-pink-900/80">Complete the quests to get your beloved $CCT</p>

        {/* Quest progress */}
        <div className="mb-6">
          <div className="mb-1 flex justify-between text-sm font-bold text-pink-900">
            <span>QUEST LOG</span>
            <span>
              {quests.length}/{steps.length}
            </span>
          </div>
          <div className="h-4 overflow-hidden rounded-full border-2 border-pink-900 bg-white">
            <div className="quest-progress h-full w-0 rounded-full bg-gradient-to-r from-pink-500 to-amber-400" />
          </div>
        </div>

        <ol className="space-y-3">
          {steps.map((step, i) => {
            const done = quests.includes(i);
            return (
              <li key={i}>
                <TiltCard
                  max={5}
                  className={`flex items-start gap-4 rounded-2xl border-2 border-b-[6px] border-r-[6px] p-4 text-left shadow-lg transition-colors ${
                    done ? 'border-green-600 bg-green-50' : 'border-pink-900 bg-white'
                  }`}
                >
                  <div className="relative shrink-0 [transform:translateZ(30px)]">
                    <Image src={step.icon} alt={step.alt} width={128} height={128} className="quest-icon h-16 w-16" />
                    <span className="absolute -left-2 -top-2 grid h-7 w-7 place-items-center rounded-full border-2 border-amber-900 bg-yellow-400 font-[family-name:var(--font-chewy)] text-sm text-black">
                      {i + 1}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1 [transform:translateZ(20px)]">
                    <h3 className="text-lg font-bold text-amber-800">{step.title}</h3>
                    <p className="text-sm text-gray-600">{step.description}</p>
                    <button
                      onClick={(e) => onComplete(i, e)}
                      disabled={done}
                      className={`btn-3d btn-sm mt-3 ${done ? 'btn-green' : 'btn-amber'}`}
                    >
                      {done ? <CheckCircle2 className="h-4 w-4" /> : <Circle className="h-4 w-4" />}
                      {done ? 'DONE' : step.footer}
                    </button>
                  </div>
                </TiltCard>
              </li>
            );
          })}
        </ol>
      </div>
    </LevelSection>
  );
}
