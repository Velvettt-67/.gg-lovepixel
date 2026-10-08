import { useEffect, lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { Navbar } from './components/navigation/Navbar';
import { Footer } from './components/footer/Footer';
import { PetalAtmosphere } from './components/cinematic/PetalAtmosphere';
import { CustomCursor } from './components/cinematic/CustomCursor';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { initSmoothScroll } from './animations/smoothScroll';

// Code-split pages for high performance and fast initial load
const Home = lazy(() => import('./pages/Home').then(m => ({ default: m.Home })));
const Community = lazy(() => import('./pages/Community').then(m => ({ default: m.Community })));
const Staff = lazy(() => import('./pages/Staff').then(m => ({ default: m.Staff })));
const Events = lazy(() => import('./pages/Events').then(m => ({ default: m.Events })));
const Partners = lazy(() => import('./pages/Partners').then(m => ({ default: m.Partners })));
const Payouts = lazy(() => import('./pages/Payouts').then(m => ({ default: m.Payouts })));
const Gallery = lazy(() => import('./pages/Gallery').then(m => ({ default: m.Gallery })));

// Scroll to top helper on route change
function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

// Gentle page loading fallback
function PageLoadingFallback() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center">
      <div className="w-10 h-10 rounded-full border-2 border-[#d3738b] border-t-transparent animate-spin mb-4" />
      <span className="font-editorial text-lg text-[#8b495d] tracking-wide">
        Entering LovePixels...
      </span>
    </div>
  );
}

export function App() {
  useEffect(() => {
    const lenis = initSmoothScroll();
    return () => {
      lenis.destroy();
    };
  }, []);

  return (
    <BrowserRouter>
      <div className="relative min-h-screen flex flex-col bg-[#faf6f2] text-[#240f17] selection:bg-[#f6cad5] selection:text-[#501328]">
        {/* Soft Organic Atmospheric Petals Layer */}
        <PetalAtmosphere />

        {/* Custom Precision Cursor (Desktop Only) */}
        <CustomCursor />

        {/* Scroll To Top Anchor */}
        <ScrollToTop />

        {/* Global Minimal Floating Navigation Bar */}
        <Navbar />

        {/* Main Content Router with Suspense and ErrorBoundary */}
        <main className="flex-1">
          <ErrorBoundary>
            <Suspense fallback={<PageLoadingFallback />}>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/community" element={<Community />} />
                <Route path="/staff" element={<Staff />} />
                <Route path="/events" element={<Events />} />
                <Route path="/partners" element={<Partners />} />
                <Route path="/payouts" element={<Payouts />} />
                <Route path="/gallery" element={<Gallery />} />
                {/* Catch-all fallback */}
                <Route path="*" element={<Home />} />
              </Routes>
            </Suspense>
          </ErrorBoundary>
        </main>

        {/* Global Cinematic Editorial Footer */}
        <Footer />
      </div>
    </BrowserRouter>
  );
}

export default App;
