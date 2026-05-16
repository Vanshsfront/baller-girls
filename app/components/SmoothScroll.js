'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import Lenis from 'lenis';

/* Site-wide inertial scroll. Lenis animates window.scroll, so the hero's
   getBoundingClientRect-based scrollProgress keeps working. smoothTouch:false
   leaves native touch scrolling on mobile. */
export default function SmoothScroll() {
  const pathname = usePathname();

  useEffect(() => {
    const lenis = new Lenis({
      lerp: 0.1,
      smoothWheel: true,
      smoothTouch: false,
      wheelMultiplier: 1,
    });
    let raf = 0;
    const tick = (t) => {
      lenis.raf(t);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
    };
  }, []);

  // Reset to top on route change (Lenis can otherwise retain offset).
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}
