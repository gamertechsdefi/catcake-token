'use client';

import { Copy, Check } from 'lucide-react';
import { useState } from 'react';
import { getResponsiveAddress } from '@/lib/formatters';
import { confettiBurst, floatText } from '@/lib/fx';

interface CopyButtonProps {
  address: string;
}

export default function CopyButton({ address }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);
  const { short: shortAddress, full: fullAddress } = getResponsiveAddress(address);


  const handleCopy = async (e: React.MouseEvent) => {
    const { clientX, clientY } = e;
    try {
      await navigator.clipboard.writeText(address);
      setCopied(true);
      confettiBurst(clientX, clientY);
      floatText(clientX, clientY, 'Copied! 🐾');
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  return (
    <button
      onClick={handleCopy}
      className={`btn-3d !rounded-full !gap-3 !px-5 font-[family-name:var(--font-fredoka)] text-sm font-bold !tracking-normal md:text-base ${copied ? 'btn-green' : 'btn-amber'}`}
    >
      <div className="">
        <span>CA:</span>
        <span className="hidden md:inline">{fullAddress}</span>
        <span className="md:hidden">{shortAddress}</span>
      </div>
      {copied ? (
        <Check size={16} strokeWidth={3} />
      ) : (
        <Copy size={16} strokeWidth={2.5} />
      )}
    </button>
  );
}
