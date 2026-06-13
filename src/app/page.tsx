'use client';

import { useState, useCallback } from 'react';
import { useSession, signOut } from 'next-auth/react';
import Navbar from '@/components/portfolio/Navbar';
import Hero from '@/components/portfolio/Hero';
import About from '@/components/portfolio/About';
import Skills from '@/components/portfolio/Skills';
import Projects from '@/components/portfolio/Projects';
import DesignGallery from '@/components/portfolio/DesignGallery';
import CVSection from '@/components/portfolio/CVSection';
import Contact from '@/components/portfolio/Contact';
import Footer from '@/components/portfolio/Footer';
import AdminLogin from '@/components/admin/AdminLogin';
import AdminDashboard from '@/components/admin/AdminDashboard';

export default function Home() {
  const [showLogin, setShowLogin] = useState(false);
  const [showDashboard, setShowDashboard] = useState(false);
  const { data: session, status } = useSession();

  const handleAdminClick = useCallback(() => {
    // While session is loading, do nothing (don't flash login)
    if (status === 'loading') return;

    if (session) {
      // Session exists — open dashboard directly
      setShowDashboard(true);
    } else {
      setShowLogin(true);
    }
  }, [session, status]);

  const handleLoginSuccess = () => {
    setShowLogin(false);
    setShowDashboard(true);
  };

  const handleDashboardClose = () => {
    // Just close the overlay — session persists
    setShowDashboard(false);
  };

  const handleDashboardLogout = () => {
    // Explicit logout — sign out and close
    signOut({ redirect: false });
    setShowDashboard(false);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar onAdminClick={handleAdminClick} />
      <main className="flex-1">
        <Hero />
        <About />
        <Skills />
        <Projects />
        <DesignGallery />
        <CVSection />
        <Contact />
      </main>
      <Footer />

      {/* Admin Login Modal */}
      <AdminLogin
        isOpen={showLogin}
        onClose={() => setShowLogin(false)}
        onSuccess={handleLoginSuccess}
      />

      {/* Admin Dashboard Overlay */}
      <AdminDashboard
        isOpen={showDashboard}
        onClose={handleDashboardClose}
        onLogout={handleDashboardLogout}
      />
    </div>
  );
}
