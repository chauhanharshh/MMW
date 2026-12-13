import { X } from 'lucide-react';
import { useState } from 'react';
import { SHOW_HELICOPTERS } from '../../contexts/ConfigContext';

const PROMO_KEY = 'mmw_promo_dismissed';

export function PromoBanner() {
  if (!SHOW_HELICOPTERS) return null;
  const [isVisible, setIsVisible] = useState(() => sessionStorage.getItem(PROMO_KEY) !== '1');

  const dismiss = () => {
    sessionStorage.setItem(PROMO_KEY, '1');
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <div className="relative bg-[#1e3a8a] text-white" role="banner" aria-label="Promotional offer">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-9 flex items-center justify-center gap-2">
        <p className="text-xs sm:text-sm font-medium text-center">
          🎁 First helicopter booking? Use code{' '}
          <span className="font-bold font-mono bg-white/15 px-1.5 py-0.5 rounded text-xs">FIRST15</span>
          {' '}for 15% off.
        </p>
        <button
          onClick={dismiss}
          className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 p-1 rounded text-white/70 hover:text-white hover:bg-white/10 transition-colors"
          aria-label="Dismiss promotional banner"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
