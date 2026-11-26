import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  Calculator,
  Dna,
  FlaskConical,
  HelpCircle,
  Microscope,
  PlayCircle,
  BookMarked,
  Mail,
  Phone,
  MapPin,
  Menu,
  X,
  Users,
} from 'lucide-react';
import { Logo } from '../components/Logo';
import { CinematicBiotechBackground } from '../components/effects/CinematicBiotechBackground';
import { FloatingDnaHero } from '../components/effects/FloatingDnaHero';
import { apiFetch } from '../lib/api';
import type { CoreTeamMember, SiteSetting } from '../types';

const FEATURES = [
  {
    title: 'Smart Learning Resources',
    desc: 'Structured modules across Microbiology, Biochemistry, Molecular Biology, Cell Biology, Bioinformatics & Immunology.',
    icon: BookOpen,
  },
  {
    title: 'Virtual Laboratory',
    desc: 'Interactive 3D DNA double helix viewer, agarose gel band intensity analyzer, and automated CFU/mL colony counter.',
    icon: Dna,
  },
  {
    title: 'Scientific Calculators',
    desc: 'Validated Molarity & C1V1=C2V2 Dilution, Reagent Preparation, Serial Dilution, and Laboratory Unit Converter.',
    icon: Calculator,
  },
  {
    title: 'Equipment Learning',
    desc: 'Detailed instrumentation guides covering working principles, parts, SOPs, safety precautions, and maintenance.',
    icon: Microscope,
  },
  {
    title: 'Technique Animations',
    desc: 'Step-by-step animated walkthroughs for PCR, Gel Electrophoresis, Gram Staining, and Spectrophotometry.',
    icon: PlayCircle,
  },
  {
    title: 'Scientific Dictionary',
    desc: 'Searchable biotechnology glossary with clear English definitions, Tamil explanations, and concept animations.',
    icon: BookMarked,
  },
  {
    title: 'Practice and Viva Zone',
    desc: 'Subject-wise viva questions, guided experiment exercises, and timed multiple-choice quizzes with explanations.',
    icon: HelpCircle,
  },
];

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [site, setSite] = useState<SiteSetting>({
    college_name: 'Department of Biotechnology',
    department_name: 'AAYVAGAM Digital Laboratory & LMS',
    about_text:
      'AAYVAGAM is an integrated biotechnology digital laboratory and learning management platform connecting students, faculty, and laboratory technicians.',
    contact_email: 'biotech@aayvagam.edu',
    contact_phone: '+91 44 2235 8000',
    address: 'Biotechnology Block, University Campus',
  });
  const [team, setTeam] = useState<CoreTeamMember[]>([]);

  useEffect(() => {
    apiFetch<{ site: SiteSetting | null; team: CoreTeamMember[] }>('/public/homepage/')
      .then((res) => {
        if (res.site) setSite(res.site);
        if (res.team) setTeam(res.team);
      })
      .catch(() => {});
  }, []);

  const navLinks = [
    { label: 'Home', href: '#home', isExternal: false },
    { label: 'About', href: '#about', isExternal: false },
    { label: 'Features', href: '#features', isExternal: false },
    { label: 'Virtual Lab', href: '/virtual-lab', isExternal: true },
    { label: 'Techniques', href: '/techniques', isExternal: true },
    { label: 'Dictionary', href: '/dictionary', isExternal: true },
    { label: 'Contact', href: '#contact', isExternal: false },
  ];

  return (
    <div className="min-h-screen bg-[#EAF8F0] text-[#17212B] relative selection:bg-[#10B981] selection:text-white">
      {/* Layered 3D Biotechnology Environment & GSAP ScrollTrigger Journey */}
      <CinematicBiotechBackground />

      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-[#E2EAE5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <a href="#home">
            <Logo />
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#64748B]">
            {navLinks.map((n) =>
              n.isExternal ? (
                <Link
                  key={n.label}
                  to={n.href}
                  className="hover:text-[#0B8F68] transition-colors font-semibold"
                >
                  {n.label}
                </Link>
              ) : (
                <a
                  key={n.label}
                  href={n.href}
                  className="hover:text-[#0B8F68] transition-colors"
                >
                  {n.label}
                </a>
              )
            )}
          </nav>

          <div className="hidden md:flex items-center gap-3">
            <Link
              to="/login"
              className="px-4 py-2 rounded-xl border border-[#E2EAE5] bg-[#F0FAF4] text-[#0B8F68] text-sm font-semibold hover:bg-[#D9F8E8] transition-colors"
            >
              Login
            </Link>
            <Link
              to="/login?mode=register"
              className="btn-primary px-4 py-2 text-sm inline-flex items-center gap-1.5"
            >
              Explore Lab
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <button
            onClick={() => setMenuOpen((v) => !v)}
            className="md:hidden p-2 rounded-xl border border-[#E2EAE5] bg-[#F0FAF4] text-[#0B8F68]"
            aria-label="Toggle menu"
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {menuOpen && (
          <div className="md:hidden bg-white border-b border-[#E2EAE5] px-4 py-4 space-y-2">
            {navLinks.map((n) =>
              n.isExternal ? (
                <Link
                  key={n.label}
                  to={n.href}
                  onClick={() => setMenuOpen(false)}
                  className="block py-2 text-sm font-semibold text-[#0B8F68] hover:text-[#097A58]"
                >
                  {n.label}
                </Link>
              ) : (
                <a
                  key={n.label}
                  href={n.href}
                  onClick={() => setMenuOpen(false)}
                  className="block py-2 text-sm font-medium text-[#17212B] hover:text-[#0B8F68]"
                >
                  {n.label}
                </a>
              )
            )}
            <div className="pt-2 flex gap-2">
              <Link
                to="/login"
                className="flex-1 text-center py-2.5 rounded-xl border border-[#E2EAE5] bg-[#F0FAF4] text-[#0B8F68] text-sm font-semibold"
              >
                Login
              </Link>
              <Link
                to="/login?mode=register"
                className="flex-1 text-center py-2.5 btn-primary text-sm"
              >
                Explore Lab
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section id="home" className="relative overflow-hidden py-12 sm:py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-6 space-y-6"
          >
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#D9F8E8] text-[#0B8F68] text-xs font-bold tracking-wide uppercase">
              <FlaskConical className="w-3.5 h-3.5" />
              {site.college_name}
            </span>

            <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#17212B] leading-tight">
              Explore the Science of Life. Experience the Future of Biotechnology.
            </h1>

            <p className="text-base sm:text-lg text-[#64748B] leading-relaxed">
              An integrated digital laboratory and learning platform designed to enhance biotechnology education through interactive learning, scientific tools and virtual laboratory experiences.
            </p>

            <div className="flex flex-wrap gap-3.5 pt-2">
              <button
                onClick={() => navigate('/login?mode=register')}
                className="btn-primary px-6 py-3.5 text-sm sm:text-base inline-flex items-center gap-2 shadow-sm"
              >
                Explore Laboratory
                <ArrowRight className="w-4 h-4" />
              </button>
              <a
                href="#features"
                className="px-6 py-3.5 rounded-xl bg-white border border-[#E2EAE5] text-[#17212B] font-semibold text-sm sm:text-base hover:bg-[#F0FAF4] transition-colors"
              >
                Discover Features
              </a>
            </div>
          </motion.div>

          <motion.div
            id="virtual-lab"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="lg:col-span-6"
          >
            <div className="aayvagam-card p-4 sm:p-5 relative overflow-hidden backdrop-blur-sm bg-white/95">
              <div className="flex items-center justify-between mb-3 relative z-10">
                <div>
                  <h2 className="font-heading font-bold text-sm text-[#17212B]">
                    Interactive 3D DNA Double Helix
                  </h2>
                  <p className="text-xs text-[#64748B]">
                    Real-time Three.js • Translucent emerald & mint • Parallax float
                  </p>
                </div>
                <Link
                  to="/virtual-lab"
                  className="px-2.5 py-1 rounded-full bg-[#D9F8E8] text-[#0B8F68] text-xs font-semibold hover:bg-[#10B981] hover:text-white transition-colors flex items-center gap-1"
                >
                  Launch Full Lab →
                </Link>
              </div>
              <FloatingDnaHero height={350} />
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-14 bg-white border-y border-[#E2EAE5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0B8F68]">
              Platform Capabilities
            </span>
            <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#17212B] mt-2">
              Everything a Modern Biotechnology Department Needs
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map((f, idx) => {
              const Icon = f.icon;
              return (
                <motion.div
                  key={f.title}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.35, delay: idx * 0.04 }}
                  className="aayvagam-soft-card p-5 hover:border-[#10B981] transition-colors"
                >
                  <div className="w-11 h-11 rounded-xl bg-[#D9F8E8] text-[#0B8F68] flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-heading font-bold text-lg text-[#17212B] mb-2">
                    {f.title}
                  </h3>
                  <p className="text-sm text-[#64748B] leading-relaxed">{f.desc}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* About & Core Team */}
      <section id="about" className="py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="aayvagam-card p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <span className="text-xs font-bold uppercase tracking-wider text-[#0B8F68]">
                About AAYVAGAM
              </span>
              <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#17212B]">
                Bridging Classroom Theory and Practical Biotechnology
              </h2>
              <p className="text-[#64748B] leading-relaxed">{site.about_text}</p>
            </div>
            <div className="lg:col-span-5 grid grid-cols-2 gap-3">
              {[
                ['3', 'Dedicated Portals'],
                ['6', 'Core Biotech Subjects'],
                ['4', 'Scientific Calculators'],
                ['3', 'Virtual Lab Modules'],
              ].map(([val, lbl]) => (
                <div key={lbl} className="aayvagam-soft-card p-4 text-center">
                  <div className="font-heading text-2xl font-extrabold text-[#0B8F68]">{val}</div>
                  <div className="text-xs text-[#64748B] font-medium mt-1">{lbl}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Core Team (Admin-managed, no invented members) */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#0B8F68]">
                  Department Leadership
                </span>
                <h2 className="font-heading text-2xl font-extrabold text-[#17212B] mt-1">
                  Core Team
                </h2>
              </div>
              <Link
                to="/login?role=admin"
                className="text-xs font-semibold text-[#0B8F68] hover:underline"
              >
                Manage via Administration →
              </Link>
            </div>

            {team.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {team.map((member) => (
                  <div key={member.id} className="aayvagam-card p-5 flex items-center gap-4">
                    {member.image_url ? (
                      <img
                        src={member.image_url}
                        alt={member.name}
                        className="w-14 h-14 rounded-full object-cover border border-[#E2EAE5] shrink-0"
                      />
                    ) : (
                      <div className="w-14 h-14 rounded-full bg-[#D9F8E8] text-[#0B8F68] flex items-center justify-center font-heading font-bold text-lg shrink-0">
                        {member.name.charAt(0)}
                      </div>
                    )}
                    <div className="min-w-0">
                      <h3 className="font-heading font-bold text-[#17212B] truncate">
                        {member.name}
                      </h3>
                      <p className="text-xs font-semibold text-[#0B8F68] truncate">{member.role}</p>
                      {member.bio && (
                        <p className="text-xs text-[#64748B] mt-1 line-clamp-2">{member.bio}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="aayvagam-card p-6 flex items-center gap-4 text-sm text-[#64748B]">
                <Users className="w-6 h-6 text-[#0B8F68] shrink-0" />
                <span>
                  Core team profiles are managed dynamically by the Department Administrator. Sign in as Administrator to add faculty leads, lab coordinators, and student contributors.
                </span>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer id="contact" className="bg-white border-t border-[#E2EAE5] py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="space-y-3">
            <Logo />
            <p className="text-sm text-[#64748B]">
              {site.college_name} — {site.department_name}
            </p>
          </div>
          <div className="space-y-2 text-sm">
            <h4 className="font-heading font-bold text-[#17212B]">Quick Links</h4>
            <div className="flex flex-col gap-1.5 text-[#64748B]">
              <a href="#features" className="hover:text-[#0B8F68]">Features</a>
              <a href="#virtual-lab" className="hover:text-[#0B8F68]">Virtual Laboratory</a>
              <Link to="/login" className="hover:text-[#0B8F68]">Student / Faculty Login</Link>
            </div>
          </div>
          <div className="space-y-2 text-sm text-[#64748B]">
            <h4 className="font-heading font-bold text-[#17212B]">Contact</h4>
            <p className="flex items-center gap-2"><Mail className="w-4 h-4 text-[#0B8F68]" /> {site.contact_email}</p>
            <p className="flex items-center gap-2"><Phone className="w-4 h-4 text-[#0B8F68]" /> {site.contact_phone}</p>
            <p className="flex items-center gap-2"><MapPin className="w-4 h-4 text-[#0B8F68]" /> {site.address}</p>
          </div>
        </div>
      </footer>
    </div>
  );
};
