'use client';

import { useState } from 'react';
import { useSession } from 'next-auth/react';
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
  const { data: session } = useSession();

  const handleAdminClick = () => {
    if (session) {
      setShowDashboard(true);
    } else {
      setShowLogin(true);
    }
  };

  const handleLoginSuccess = () => {
    setShowLogin(false);
    setShowDashboard(true);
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
        onClose={() => setShowDashboard(false)}
      />
    </div>
  );
}
