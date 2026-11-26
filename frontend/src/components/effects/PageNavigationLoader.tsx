import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MolecularDNAAnimation } from './MolecularDNAAnimation';
import { getRouteLoadingMessage } from './animationConfig';
import { Logo } from '../Logo';
import { Dna, Sparkles } from 'lucide-react';

interface PageNavigationLoaderProps {
  isVisible: boolean;
  targetPathname: string;
}

export const PageNavigationLoader: React.FC<PageNavigationLoaderProps> = ({
  isVisible,
  targetPathname,
}) => {
  const { title, subtitle } = getRouteLoadingMessage(targetPathname);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          key="aayvagam-page-loader"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.35, ease: 'easeInOut' } }}
          className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#EAF8F0]/92 dark:bg-[#071E18]/94 backdrop-blur-xl pointer-events-auto select-none overflow-hidden"
          style={{ willChange: 'opacity' }}
          role="status"
          aria-live="polite"
          aria-label={`Loading ${title}`}
        >
          {/* Subtle Ambient Radial Glow */}
          <div className="absolute w-[500px] h-[500px] rounded-full bg-gradient-to-tr from-[#10B981]/20 via-[#06B6D4]/15 to-transparent blur-3xl pointer-events-none" />

          {/* Background Micro Grid Scan */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#0b8f680a_1px,transparent_1px),linear-gradient(to_bottom,#0b8f680a_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none" />

          {/* Centered 3D Molecular DNA Animation */}
          <div className="relative z-10 flex flex-col items-center justify-center">
            <motion.div
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="relative flex items-center justify-center"
            >
              <MolecularDNAAnimation size={300} active={isVisible} />
            </motion.div>

            {/* AAYVAGAM Branding and Contextual Indicator */}
            <motion.div
              initial={{ y: 15, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.1, duration: 0.35 }}
              className="mt-2 text-center max-w-md px-6 space-y-2 z-10"
            >
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/80 dark:bg-white/10 border border-[#10B981]/30 shadow-sm backdrop-blur-md">
                <Dna className="w-3.5 h-3.5 text-[#0B8F68] dark:text-[#10B981] animate-spin" />
                <span className="text-xs font-extrabold tracking-wider text-[#0B8F68] dark:text-[#6ee7b7] uppercase">
                  AAYVAGAM BIOTECHNOLOGY
                </span>
                <Sparkles className="w-3 h-3 text-[#06B6D4]" />
              </div>

              <h3 className="font-heading font-extrabold text-lg sm:text-xl text-[#17212B] dark:text-white tracking-tight">
                {title}
              </h3>

              <p className="text-xs sm:text-sm text-[#64748B] dark:text-emerald-200/80 font-medium leading-relaxed">
                {subtitle}
              </p>

              {/* Minimal Clean Scientific Scanning Pulse Indicator (No Fake Numbers) */}
              <div className="pt-2 flex justify-center">
                <div className="w-36 h-1 rounded-full bg-[#E2EAE5] dark:bg-emerald-950/60 overflow-hidden relative">
                  <motion.div
                    className="absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-[#10B981] to-transparent rounded-full"
                    animate={{
                      x: ['-100%', '200%'],
                    }}
                    transition={{
                      repeat: Infinity,
                      duration: 1.2,
                      ease: 'easeInOut',
                    }}
                  />
                </div>
              </div>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
