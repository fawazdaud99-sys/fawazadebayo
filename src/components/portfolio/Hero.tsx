'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { motion } from 'framer-motion';
import { Download, FolderOpen, Mail, Github, Linkedin, Twitter, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

const fullName = 'Dauda Fawaz Adebayo';
const titles = ['IT Student', 'UI/UX Designer', 'Software Developer'];

// Floating shapes configuration — uses string percentage values for consistent SSR/client rendering
const floatingShapes = [
  { size: 60, x: '10%', y: '20%', delay: 0, duration: 8, shape: 'circle' },
  { size: 40, x: '85%', y: '15%', delay: 1.5, duration: 10, shape: 'square' },
  { size: 80, x: '75%', y: '70%', delay: 0.8, duration: 12, shape: 'circle' },
  { size: 30, x: '15%', y: '75%', delay: 2, duration: 9, shape: 'triangle' },
  { size: 50, x: '50%', y: '85%', delay: 3, duration: 11, shape: 'square' },
  { size: 35, x: '90%', y: '50%', delay: 1, duration: 7, shape: 'circle' },
  { size: 45, x: '30%', y: '10%', delay: 2.5, duration: 13, shape: 'diamond' },
  { size: 55, x: '60%', y: '30%', delay: 0.5, duration: 9, shape: 'circle' },
];

// Deterministic particle config — uses rounded integer values to avoid SSR/client number precision differences
const particles = Array.from({ length: 30 }, (_, i) => {
  // Simple hash-based deterministic values
  const hash1 = ((i * 2654435761) >>> 0) % 100;
  const hash2 = ((i * 340573321 + 1) >>> 0) % 100;
  const hash3 = ((i * 1013904223 + 2) >>> 0) % 4 + 1;
  const hash4 = ((i * 1664525 + 3) >>> 0) % 5 + 4;
  const hash5 = ((i * 6364136223 + 4) >>> 0) % 4;
  return {
    id: i,
    x: hash1,
    y: hash2,
    size: hash3,
    duration: hash4,
    delay: hash5,
  };
});

export default function Hero() {
  const [displayedTitle, setDisplayedTitle] = useState('');
  const [downloading, setDownloading] = useState(false);
  // Use useSyncExternalStore for safe client detection (avoids hydration mismatch & lint errors)
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
  const typewriterRef = useRef({
    titleIndex: 0,
    isDeleting: false,
    text: '',
  });

  // Only render animated particles after mount to avoid hydration mismatch (mounted is from useSyncExternalStore)

  // Typewriter effect using ref to avoid synchronous setState in effect
  useEffect(() => {
    const state = typewriterRef.current;

    const tick = (): ReturnType<typeof setTimeout> => {
      const currentTitle = titles[state.titleIndex];

      if (!state.isDeleting) {
        if (state.text.length < currentTitle.length) {
          state.text = currentTitle.slice(0, state.text.length + 1);
          setDisplayedTitle(state.text);
          return setTimeout(tick, 80);
        } else {
          state.isDeleting = true;
          return setTimeout(tick, 2000);
        }
      } else {
        if (state.text.length > 0) {
          state.text = state.text.slice(0, -1);
          setDisplayedTitle(state.text);
          return setTimeout(tick, 40);
        } else {
          state.isDeleting = false;
          state.titleIndex = (state.titleIndex + 1) % titles.length;
          return setTimeout(tick, 500);
        }
      }
    };

    const timeout = setTimeout(tick, 1000);
    return () => clearTimeout(timeout);
  }, []);

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      const offset = 80;
      const top = element.offsetTop - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  };

  const handleDownloadCV = async () => {
    setDownloading(true);
    try {
      // First, get the active CV info
      const cvRes = await fetch('/api/cv');
      if (!cvRes.ok) {
        toast.error('No CV available for download');
        return;
      }
      const cvData = await cvRes.json();
      if (!cvData || !cvData.id) {
        toast.error('No CV available for download');
        return;
      }
      // Download via the download API (increments count + forces download)
      const link = document.createElement('a');
      link.href = `/api/cv/download/${cvData.id}`;
      link.download = cvData.originalName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success('CV download started!');
    } catch {
      toast.error('Failed to download CV');
    } finally {
      setDownloading(false);
    }
  };

  // Letter animation variants
  const letterVariants = {
    hidden: { opacity: 0, y: 50, rotateX: -90 },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      rotateX: 0,
      transition: {
        delay: i * 0.04 + 0.3,
        duration: 0.5,
        ease: 'easeOut',
      },
    }),
  };

  return (
    <section
      id="home"
      className="relative flex min-h-screen items-center justify-center overflow-hidden gradient-bg"
    >
      {/* Animated particles — only rendered on client to avoid hydration mismatch */}
      {mounted && (
        <div className="absolute inset-0 pointer-events-none">
          {particles.map((particle) => (
            <motion.div
              key={particle.id}
              className="absolute rounded-full bg-[#FF7A00]/30"
              style={{
                left: `${particle.x}%`,
                top: `${particle.y}%`,
                width: particle.size,
                height: particle.size,
              }}
              animate={{
                y: [0, -30, 0],
                opacity: [0.2, 0.8, 0.2],
                scale: [1, 1.5, 1],
              }}
              transition={{
                duration: particle.duration,
                delay: particle.delay,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            />
          ))}
        </div>
      )}

      {/* Floating geometric shapes */}
      <div className="absolute inset-0 pointer-events-none">
        {floatingShapes.map((shape, index) => (
          <motion.div
            key={index}
            className="absolute"
            style={{ left: shape.x, top: shape.y }}
            animate={{
              y: [0, -30, 0],
              rotate: [0, 180, 360],
              opacity: [0.15, 0.35, 0.15],
            }}
            transition={{
              duration: shape.duration,
              delay: shape.delay,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          >
            {shape.shape === 'circle' && (
              <div
                className="rounded-full border-2 border-[#FF7A00]/30"
                style={{ width: shape.size, height: shape.size }}
              />
            )}
            {shape.shape === 'square' && (
              <div
                className="rounded-md border-2 border-[#FF7A00]/20 rotate-45"
                style={{ width: shape.size, height: shape.size }}
              />
            )}
            {shape.shape === 'triangle' && (
              <div
                className="border-l-[15px] border-r-[15px] border-b-[26px] border-l-transparent border-r-transparent border-b-[#FF7A00]/20"
                style={{ width: 0, height: 0 }}
              />
            )}
            {shape.shape === 'diamond' && (
              <div
                className="border-2 border-[#FF7A00]/25 rotate-45 rounded-sm"
                style={{ width: shape.size * 0.7, height: shape.size * 0.7 }}
              />
            )}
          </motion.div>
        ))}
      </div>

      {/* Glassmorphism decorative elements */}
      <div className="absolute inset-0 pointer-events-none">
        <motion.div
          className="absolute top-[10%] right-[5%] w-64 h-64 rounded-full glass opacity-20"
          animate={{ scale: [1, 1.2, 1], rotate: [0, 90, 0] }}
          transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
        />
        <motion.div
          className="absolute bottom-[15%] left-[8%] w-48 h-48 rounded-full glass opacity-15"
          animate={{ scale: [1.2, 1, 1.2], rotate: [0, -90, 0] }}
          transition={{ duration: 15, repeat: Infinity, ease: 'linear' }}
        />
        <motion.div
          className="absolute top-[40%] left-[2%] w-32 h-32 rounded-2xl glass opacity-10 rotate-45"
          animate={{ scale: [1, 1.3, 1] }}
          transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
        />
      </div>

      {/* Animated wave background — 4 layered SVG waves at the bottom */}
      <div className="absolute bottom-0 left-0 w-full h-[35vh] min-h-[200px] pointer-events-none overflow-hidden">
        {/* Wave layer 1 — back, slowest (25s), subtle deep purple */}
        <div className="wave-layer-1 absolute bottom-0 left-0 w-[200%] h-full">
          <svg
            viewBox="0 0 2880 320"
            preserveAspectRatio="none"
            className="w-full h-full"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M0,220 C120,160 240,160 360,220 C480,280 600,280 720,220 C840,160 960,160 1080,220 C1200,280 1320,280 1440,220 C1560,160 1680,160 1800,220 C1920,280 2040,280 2160,220 C2280,160 2400,160 2520,220 C2640,280 2760,280 2880,220 L2880,320 L0,320 Z"
              fill="rgba(26,10,46,0.3)"
            />
          </svg>
        </div>

        {/* Wave layer 2 — mid-back (20s), deep blue-teal tint */}
        <div className="wave-layer-2 absolute bottom-0 left-0 w-[200%] h-full">
          <svg
            viewBox="0 0 2880 320"
            preserveAspectRatio="none"
            className="w-full h-full"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M0,250 C180,190 360,190 540,250 C720,310 900,310 1080,250 C1260,190 1440,190 1620,250 C1800,310 1980,310 2160,250 C2340,190 2520,190 2700,250 C2880,310 2880,310 2880,250 L2880,320 L0,320 Z"
              fill="rgba(10,21,32,0.4)"
            />
          </svg>
        </div>

        {/* Wave layer 3 — mid-front (18s reverse), subtle orange tint */}
        <div className="wave-layer-3 absolute bottom-0 left-0 w-[200%] h-full">
          <svg
            viewBox="0 0 2880 320"
            preserveAspectRatio="none"
            className="w-full h-full"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M0,270 C160,230 320,230 480,270 C640,310 800,310 960,270 C1120,230 1280,230 1440,270 C1600,310 1760,310 1920,270 C2080,230 2240,230 2400,270 C2560,310 2720,310 2880,270 L2880,320 L0,320 Z"
              fill="rgba(255,122,0,0.07)"
            />
          </svg>
        </div>

        {/* Wave layer 4 — front, fastest (15s), orange accent */}
        <div className="wave-layer-4 absolute bottom-0 left-0 w-[200%] h-full">
          <svg
            viewBox="0 0 2880 320"
            preserveAspectRatio="none"
            className="w-full h-full"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M0,285 C90,255 180,255 270,285 C360,315 450,315 540,285 C630,255 720,255 810,285 C900,315 990,315 1080,285 C1170,255 1260,255 1350,285 C1440,315 1530,315 1620,285 C1710,255 1800,255 1890,285 C1980,315 2070,315 2160,285 C2250,255 2340,255 2430,285 C2520,315 2610,315 2700,285 C2790,255 2880,255 2880,285 L2880,320 L0,320 Z"
              fill="rgba(255,122,0,0.12)"
            />
          </svg>
        </div>

        {/* Fade overlay at top of wave section for smooth blend */}
        <div className="absolute top-0 left-0 w-full h-24 bg-gradient-to-b from-transparent to-transparent" />
      </div>

      {/* Main content */}
      <div className="relative z-10 mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 text-center">
        {/* Name with staggered letter animation */}
        <div className="mb-4 sm:mb-6">
          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight text-white">
            {fullName.split('').map((char, i) => (
              <motion.span
                key={i}
                custom={i}
                variants={letterVariants}
                initial="hidden"
                animate="visible"
                className={char === ' ' ? 'inline-block w-3 sm:w-4' : 'inline-block'}
                style={{ display: 'inline-block' }}
              >
                {char === ' ' ? '\u00A0' : char}
              </motion.span>
            ))}
          </h1>
        </div>

        {/* Animated title with typewriter */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.5, duration: 0.6 }}
          className="mb-6 sm:mb-8"
        >
          <h2 className="text-lg sm:text-xl md:text-2xl font-medium text-white/90">
            <span className="text-[#FF7A00]">{displayedTitle}</span>
            <motion.span
              animate={{ opacity: [1, 0] }}
              transition={{ duration: 0.5, repeat: Infinity, repeatType: 'reverse' }}
              className="inline-block w-[2px] h-6 sm:h-7 md:h-8 bg-[#FF7A00] ml-1 align-middle"
            />
          </h2>
        </motion.div>

        {/* Professional introduction */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.8, duration: 0.6 }}
          className="mx-auto mb-8 sm:mb-10 max-w-2xl text-sm sm:text-base md:text-lg text-white/70 leading-relaxed"
        >
          A passionate and detail-oriented IT student with a strong foundation in
          software development and UI/UX design. Dedicated to creating elegant
          digital experiences that solve real-world problems and make a meaningful impact.
        </motion.p>

        {/* CTA Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 2.1, duration: 0.6 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 mb-10 sm:mb-12"
        >
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Button
              size="lg"
              onClick={handleDownloadCV}
              disabled={downloading}
              className="bg-[#FF7A00] hover:bg-[#FF7A00]/90 text-white font-semibold px-6 sm:px-8 shadow-lg shadow-[#FF7A00]/25 h-11 sm:h-12"
            >
              {downloading ? <Loader2 className="mr-2 h-4 w-4 sm:h-5 sm:w-5 animate-spin" /> : <Download className="mr-2 h-4 w-4 sm:h-5 sm:w-5" />}
              {downloading ? 'Downloading...' : 'Download CV'}
            </Button>
          </motion.div>

          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Button
              size="lg"
              variant="outline"
              onClick={() => scrollToSection('projects')}
              className="border-[#FF7A00]/50 text-[#FF7A00] hover:bg-[#FF7A00]/10 hover:border-[#FF7A00] font-semibold px-6 sm:px-8 h-11 sm:h-12 bg-transparent"
            >
              <FolderOpen className="mr-2 h-4 w-4 sm:h-5 sm:w-5" />
              View Projects
            </Button>
          </motion.div>

          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Button
              size="lg"
              variant="outline"
              onClick={() => scrollToSection('contact')}
              className="border-white/30 text-white hover:bg-white/10 hover:border-white/50 font-semibold px-6 sm:px-8 h-11 sm:h-12 bg-transparent"
            >
              <Mail className="mr-2 h-4 w-4 sm:h-5 sm:w-5" />
              Contact Me
            </Button>
          </motion.div>
        </motion.div>

        {/* Social Links */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2.4, duration: 0.6 }}
          className="flex items-center justify-center gap-4"
        >
          {[
            { icon: Github, href: 'https://github.com', label: 'GitHub' },
            { icon: Linkedin, href: 'https://linkedin.com', label: 'LinkedIn' },
            { icon: Twitter, href: 'https://twitter.com', label: 'Twitter' },
          ].map((social, index) => (
            <motion.a
              key={social.label}
              href={social.href}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-full glass text-white/70 hover:text-[#FF7A00] hover:border-[#FF7A00]/30 transition-colors"
              whileHover={{ scale: 1.15, y: -3 }}
              whileTap={{ scale: 0.9 }}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 2.5 + index * 0.1 }}
              aria-label={social.label}
            >
              <social.icon className="h-5 w-5 sm:h-6 sm:w-6" />
            </motion.a>
          ))}
        </motion.div>
      </div>

      {/* Scroll indicator */}
      <motion.div
        className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 3, duration: 0.6 }}
      >
        <motion.button
          onClick={() => scrollToSection('about')}
          className="flex flex-col items-center gap-2 text-white/50 hover:text-[#FF7A00] transition-colors focus:outline-none"
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          aria-label="Scroll to about section"
        >
          <span className="text-xs font-medium tracking-wider uppercase">Scroll</span>
          <div className="w-5 h-8 rounded-full border-2 border-current flex items-start justify-center p-1">
            <motion.div
              className="w-1 h-1.5 rounded-full bg-current"
              animate={{ y: [0, 8, 0] }}
              transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
            />
          </div>
        </motion.button>
      </motion.div>
    </section>
  );
}
