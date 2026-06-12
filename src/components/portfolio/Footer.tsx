'use client';

import { Github, Linkedin, Twitter, ArrowUp, Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';

// ─── Navigation links ─────────────────────────────────────────────
const navLinks = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Skills', href: '#skills' },
  { label: 'Projects', href: '#projects' },
  { label: 'Gallery', href: '#gallery' },
  { label: 'CV', href: '#cv' },
  { label: 'Contact', href: '#contact' },
];

const socialLinks = [
  { icon: Github, href: 'https://github.com', label: 'GitHub' },
  { icon: Linkedin, href: 'https://linkedin.com', label: 'LinkedIn' },
  { icon: Twitter, href: 'https://twitter.com', label: 'Twitter' },
];

// ─── Main Footer ──────────────────────────────────────────────────
export default function Footer() {
  const scrollToSection = (href: string) => {
    const id = href.replace('#', '');
    const element = document.getElementById(id);
    if (element) {
      const offset = 80;
      const top = element.offsetTop - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const currentYear = new Date().getFullYear();

  return (
    <footer className="relative bg-[#0a192f] text-white mt-auto">
      {/* Top orange accent line */}
      <div className="h-1 w-full bg-gradient-to-r from-[#FF7A00] via-[#FF9A44] to-[#FF7A00]/50" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Main footer content */}
        <div className="py-12 sm:py-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10">
          {/* Column 1 - Brand */}
          <div>
            <h3 className="text-2xl font-bold mb-4">
              <span className="text-[#FF7A00]">D</span>
              auda <span className="text-[#FF7A00]">F</span>awaz{' '}
              <span className="text-[#FF7A00]">A</span>debayo
            </h3>
            <p className="text-white/60 text-sm leading-relaxed max-w-sm">
              IT Student, UI/UX Designer & Software Developer. Passionate about
              creating elegant digital experiences that solve real-world
              problems.
            </p>
            {/* Social icons */}
            <div className="flex gap-3 mt-6">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/5 border border-white/10 text-white/60 hover:text-[#FF7A00] hover:border-[#FF7A00]/30 hover:bg-[#FF7A00]/10 transition-colors"
                  aria-label={social.label}
                >
                  <social.icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Column 2 - Quick Links */}
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-[#FF7A00] mb-4">
              Quick Links
            </h4>
            <nav className="grid grid-cols-2 gap-x-6 gap-y-2">
              {navLinks.map((link) => (
                <button
                  key={link.href}
                  onClick={() => scrollToSection(link.href)}
                  className="text-left text-sm text-white/60 hover:text-[#FF7A00] transition-colors py-1"
                >
                  {link.label}
                </button>
              ))}
            </nav>
          </div>

          {/* Column 3 - Contact Info */}
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-[#FF7A00] mb-4">
              Get In Touch
            </h4>
            <div className="space-y-3">
              <a
                href="mailto:fawazdaud99@gmail.com"
                className="block text-sm text-white/60 hover:text-[#FF7A00] transition-colors"
              >
                fawazdaud99@gmail.com
              </a>
              <a
                href="tel:+2250500603677"
                className="block text-sm text-white/60 hover:text-[#FF7A00] transition-colors"
              >
                +225 05 00 60 36 77
              </a>
              <p className="text-sm text-white/60">Côte d&apos;Ivoire</p>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-white/10 py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-1 text-sm text-white/40">
            <span>&copy; {currentYear} Dauda Fawaz Adebayo. All rights reserved.</span>
          </div>

          <div className="flex items-center gap-1 text-sm text-white/40">
            <span>Designed &amp; Built with</span>
            <Heart className="h-3.5 w-3.5 text-[#FF7A00] fill-[#FF7A00] mx-0.5" />
          </div>
        </div>
      </div>

      {/* Back to top button */}
      <div className="absolute -top-5 right-4 sm:right-8">
        <Button
          onClick={scrollToTop}
          size="icon"
          className="h-10 w-10 rounded-full bg-[#FF7A00] hover:bg-[#FF7A00]/90 text-white shadow-lg shadow-[#FF7A00]/25"
          aria-label="Back to top"
        >
          <ArrowUp className="h-4 w-4" />
        </Button>
      </div>
    </footer>
  );
}
