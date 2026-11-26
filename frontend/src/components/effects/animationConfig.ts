/**
 * AAYVAGAM Centralized Biotechnology Animation Configuration
 * Handles responsive performance tiers, reduced-motion preferences,
 * color tokens, and scene lifecycle management.
 */

export const BIOTECH_COLORS = {
  primaryGreen: '#0B8F68',
  emerald: '#10B981',
  mint: '#6EE7B7',
  cyan: '#06B6D4',
  teal: '#0D9488',
  softBg: '#EAF8F0',
  white: '#FFFFFF',
  glowHex: 0x10b981,
  cyanHex: 0x06b6d4,
  mintHex: 0x6ee7b7,
  whiteHex: 0xffffff,
  accentHex: 0x0b8f68,
} as const;

export interface DeviceTier {
  isMobile: boolean;
  isTablet: boolean;
  prefersReducedMotion: boolean;
  hasWebGL: boolean;
  maxParticles: number;
  dpr: number;
}

export function getDeviceTier(): DeviceTier {
  if (typeof window === 'undefined') {
    return {
      isMobile: false,
      isTablet: false,
      prefersReducedMotion: false,
      hasWebGL: true,
      maxParticles: 40,
      dpr: 1,
    };
  }

  const width = window.innerWidth;
  const isMobile = width < 768;
  const isTablet = width >= 768 && width < 1024;
  const prefersReducedMotion =
    window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches ?? false;

  let hasWebGL = true;
  try {
    const canvas = document.createElement('canvas');
    hasWebGL = !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch {
    hasWebGL = false;
  }

  const maxParticles = prefersReducedMotion
    ? 0
    : isMobile
    ? 25
    : isTablet
    ? 45
    : 80;

  const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);

  return {
    isMobile,
    isTablet,
    prefersReducedMotion,
    hasWebGL,
    maxParticles,
    dpr,
  };
}

/**
 * Route-specific loading messages for the central 3D DNA Navigation Loader
 */
export function getRouteLoadingMessage(pathname: string): { title: string; subtitle: string } {
  if (pathname === '/' || pathname === '') {
    return {
      title: 'AAYVAGAM Portal',
      subtitle: 'Configuring Interactive Biotechnology Environment...',
    };
  }
  if (pathname.startsWith('/login')) {
    return {
      title: 'Secure Academic Gateway',
      subtitle: 'Verifying Department Security Credentials...',
    };
  }
  if (pathname.startsWith('/student')) {
    return {
      title: 'Student Research Dashboard',
      subtitle: 'Synchronizing Curriculum, Virtual Labs & Viva Datasets...',
    };
  }
  if (pathname.startsWith('/teacher')) {
    return {
      title: 'Faculty Academic Station',
      subtitle: 'Loading Classrooms, Laboratory Protocols & Evaluation Records...',
    };
  }
  if (pathname.startsWith('/technician')) {
    return {
      title: 'Laboratory Engineering Suite',
      subtitle: 'Initializing Instrumentation Logs & Chemical Inventory...',
    };
  }
  if (pathname.startsWith('/admin')) {
    return {
      title: 'Department Administration',
      subtitle: 'Loading Department Directory, Infrastructure & Settings...',
    };
  }
  if (pathname.startsWith('/virtual-lab')) {
    return {
      title: 'Central Virtual Laboratory',
      subtitle: 'Bootstrapping 3D Macromolecular Visualizer & Densitometry Engine...',
    };
  }
  if (pathname.startsWith('/dictionary')) {
    return {
      title: 'Scientific Lexicon (அகராதி)',
      subtitle: 'Indexing Bilingual Terms, Molecular Mechanism Models & Audio...',
    };
  }
  if (pathname.startsWith('/techniques')) {
    return {
      title: 'Technique Animations Studio',
      subtitle: 'Calibrating Interactive Wet-Lab SOP Simulators & Voice Engines...',
    };
  }
  return {
    title: 'AAYVAGAM Biotechnology Lab',
    subtitle: 'Synthesizing Molecular Workspace...',
  };
}
