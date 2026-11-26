import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { PageNavigationLoader } from './PageNavigationLoader';
import { motion, AnimatePresence } from 'framer-motion';

interface PageTransitionContextType {
  isNavigating: boolean;
  triggerManualTransition: (message?: string) => void;
}

const PageTransitionContext = createContext<PageTransitionContextType>({
  isNavigating: false,
  triggerManualTransition: () => {},
});

export const usePageTransition = () => useContext(PageTransitionContext);

interface PageTransitionProviderProps {
  children: React.ReactNode;
}

export const PageTransitionProvider: React.FC<PageTransitionProviderProps> = ({ children }) => {
  const location = useLocation();
  const [isNavigating, setIsNavigating] = useState(false);
  const [activePathname, setActivePathname] = useState(location.pathname);
  const previousPathnameRef = useRef(location.pathname);
  const isFirstMountRef = useRef(true);

  useEffect(() => {
    // Skip loader on first initial mount to ensure immediate first paint
    if (isFirstMountRef.current) {
      isFirstMountRef.current = false;
      previousPathnameRef.current = location.pathname;
      return;
    }

    // Only trigger if pathname actually changed (ignore hash / query only clicks)
    if (location.pathname === previousPathnameRef.current) {
      return;
    }

    previousPathnameRef.current = location.pathname;
    setActivePathname(location.pathname);
    setIsNavigating(true);

    // Responsive cinematic transition window (350ms - 420ms)
    // Ensures Three.js DNA renders smoothly without abrupt flashing
    const timer = setTimeout(() => {
      setIsNavigating(false);
    }, 420);

    return () => clearTimeout(timer);
  }, [location.pathname]);

  const triggerManualTransition = (customPath?: string) => {
    if (customPath) setActivePathname(customPath);
    setIsNavigating(true);
    setTimeout(() => setIsNavigating(false), 420);
  };

  return (
    <PageTransitionContext.Provider value={{ isNavigating, triggerManualTransition }}>
      {/* Centered 3D Molecular DNA Navigation Loader */}
      <PageNavigationLoader isVisible={isNavigating} targetPathname={activePathname} />

      {/* Main Page View with Smooth Content Transition */}
      <AnimatePresence mode="wait">
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0.88, filter: 'blur(2px)', scale: 0.995 }}
          animate={{ opacity: 1, filter: 'blur(0px)', scale: 1 }}
          exit={{ opacity: 0.92, filter: 'blur(3px)', scale: 0.995 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="w-full min-h-screen"
        >
          {children}
        </motion.div>
      </AnimatePresence>
    </PageTransitionContext.Provider>
  );
};
