import { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import Lenis from '@studio-freight/lenis';
import SpatialSidebar from './SpatialSidebar';
import SpatialHeader from './SpatialHeader';
import AnimatedBackground from './AnimatedBackground';

/**
 * AppShell — persistent layout wrapper for Spatial UI.
 */
export default function AppShell() {
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // https://www.desmos.com/calculator/brs54l4xou
      direction: 'vertical',
      gestureDirection: 'vertical',
      smooth: true,
      mouseMultiplier: 1,
      smoothTouch: false,
      touchMultiplier: 2,
      infinite: false,
    });

    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }

    requestAnimationFrame(raf);

    return () => {
      lenis.destroy();
    };
  }, []);

  return (
    <div className="min-h-screen relative">
      <AnimatedBackground />

      <SpatialHeader />
      <SpatialSidebar />

      {/* Main Content Area - Shifted right for sidebar, down for header */}
      <main className="pl-28 pt-24 pr-8 pb-8 min-h-screen w-full flex flex-col">
        <div className="w-full flex-1 relative flex flex-col">
          <Outlet />
        </div>
      </main>
      
      {/* Footer can be floated at the bottom right */}
      <footer className="fixed bottom-4 right-8 text-right z-50">
        <p className="text-[10px] text-white/40">
          Data sourced from <a href="https://clinicaltrials.gov" target="_blank" rel="noopener noreferrer" className="hover:text-white/80 transition-smooth">ClinicalTrials.gov</a>
          <br/>© {new Date().getFullYear()} Kenya Cancer Trials Hub
        </p>
      </footer>
    </div>
  );
}
