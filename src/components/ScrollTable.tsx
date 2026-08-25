import type { ReactNode } from 'react';

// Wraps a <table> in its own horizontal-scroll container, separate from the
// card's rounded-corner `overflow: hidden` clipping — putting overflowX on the
// same element as the border-radius clip would hide scrolled-out content
// instead of revealing it via scroll.
export default function ScrollTable({ children }: { children: ReactNode }) {
  return <div style={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>{children}</div>;
}
