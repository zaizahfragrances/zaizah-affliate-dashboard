import { useEffect, useState } from 'react';

const MOBILE_BREAKPOINT = 768;

// This app uses inline styles (no Tailwind/CSS media queries), so responsive
// layout decisions are driven from JS via this hook instead.
export function useIsMobile() {
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < MOBILE_BREAKPOINT : false
  );

  useEffect(() => {
    function onResize() {
      setIsMobile(window.innerWidth < MOBILE_BREAKPOINT);
    }
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  return isMobile;
}
