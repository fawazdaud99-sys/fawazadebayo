'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { motion, useInView, AnimatePresence } from 'framer-motion';
import {
  User,
  Mail,
  Phone,
  MapPin,
  GraduationCap,
  Target,
  Briefcase,
  Camera,
  Loader2,
  Check,
  Upload,
} from 'lucide-react';

// Quick info data
const quickInfo = [
  { label: 'Name', value: 'Dauda Fawaz Adebayo', icon: User },
  { label: 'Email', value: 'fawazdaud99@gmail.com', icon: Mail },
  { label: 'Phone', value: '+225 05 00 60 36 77', icon: Phone },
  { label: 'Location', value: 'Côte d\'Ivoire', icon: MapPin },
];

// Education data
const education = [
  {
    degree: 'Bachelor of Science in Information Technology',
    institution: 'University of Abidjan',
    period: 'In Progress',
  },
];

export default function About() {
  const sectionRef = useRef<HTMLElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: '-100px' });

  const leftRef = useRef<HTMLDivElement>(null);
  const leftInView = useInView(leftRef, { once: true, margin: '-50px' });

  const rightRef = useRef<HTMLDivElement>(null);
  const rightInView = useInView(rightRef, { once: true, margin: '-50px' });

  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    async function fetchSettings() {
      try {
        const res = await fetch('/api/settings');
        if (res.ok) {
          const data = await res.json();
          if (data.profileImage) {
            setProfileImage(data.profileImage);
          }
        }
      } catch {
        // Silently handle
      }
    }
    fetchSettings();
  }, []);

  const handleImageClick = useCallback(() => {
    if (!isUploading) {
      fileInputRef.current?.click();
    }
  }, [isUploading]);

  const handleFileChange = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Reset the input so the same file can be re-selected
    e.target.value = '';

    // Validate file type
    if (!file.type.startsWith('image/')) {
      return;
    }

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      return;
    }

    setIsUploading(true);
    setUploadSuccess(false);

    try {
      // Step 1: Upload the file
      const formData = new FormData();
      formData.append('file', file);
      formData.append('type', 'profile');

      const uploadRes = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      if (!uploadRes.ok) {
        throw new Error('Upload failed');
      }

      const uploadData = await uploadRes.json();
      const imageUrl = uploadData.url || uploadData.file?.url;

      if (!imageUrl) {
        throw new Error('No URL returned from upload');
      }

      // Step 2: Update settings with the new profile image URL
      const settingsRes = await fetch('/api/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profileImage: imageUrl }),
      });

      if (!settingsRes.ok) {
        throw new Error('Failed to update settings');
      }

      // Step 3: Update local state
      setProfileImage(imageUrl);
      setUploadSuccess(true);

      // Clear success state after a brief moment
      setTimeout(() => setUploadSuccess(false), 2000);
    } catch {
      // Silently handle upload errors
    } finally {
      setIsUploading(false);
    }
  }, []);

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative py-20 sm:py-28 md:py-32 bg-background"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Title */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="mb-12 sm:mb-16 text-center"
        >
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-foreground mb-4">
            About{' '}
            <span className="text-[#FF7A00]">Me</span>
          </h2>
          <div className="mx-auto h-1 w-20 rounded-full bg-[#FF7A00]" />
          <p className="mt-4 text-muted-foreground text-sm sm:text-base max-w-xl mx-auto">
            Get to know more about who I am, what I do, and what inspires me.
          </p>
        </motion.div>

        {/* Two-column layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-start">
          {/* Left Column - Profile Image */}
          <motion.div
            ref={leftRef}
            initial={{ opacity: 0, x: -60 }}
            animate={leftInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.7, ease: 'easeOut' }}
            className="flex flex-col items-center lg:items-end"
          >
            {/* Profile image */}
            <div className="relative group">
              <motion.div
                className="relative w-64 h-64 sm:w-72 sm:h-72 md:w-80 md:h-80 rounded-full overflow-hidden border-[6px] border-[#FF7A00] shadow-xl shadow-[#FF7A00]/25 cursor-pointer"
                whileHover={{ scale: 1.03 }}
                transition={{ duration: 0.3 }}
                onClick={handleImageClick}
              >
                {profileImage ? (
                  <img
                    src={profileImage}
                    alt="Dauda Fawaz Adebayo"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  /* Gradient avatar placeholder */
                  <div className="w-full h-full bg-gradient-to-br from-[#FF7A00] via-[#FF7A00]/70 to-[#0a192f] flex items-center justify-center">
                    <span className="text-6xl sm:text-7xl md:text-8xl font-bold text-white/90 select-none">
                      DF
                    </span>
                  </div>
                )}

                {/* Hover overlay for upload hint */}
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-center gap-2">
                  <AnimatePresence mode="wait">
                    {isUploading ? (
                      <motion.div
                        key="uploading"
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        className="flex flex-col items-center gap-2"
                      >
                        <Loader2 className="h-8 w-8 text-white animate-spin" />
                        <span className="text-sm text-white/90 font-medium">Uploading...</span>
                      </motion.div>
                    ) : uploadSuccess ? (
                      <motion.div
                        key="success"
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        className="flex flex-col items-center gap-2"
                      >
                        <div className="h-10 w-10 rounded-full bg-green-500 flex items-center justify-center">
                          <Check className="h-6 w-6 text-white" />
                        </div>
                        <span className="text-sm text-white/90 font-medium">Updated!</span>
                      </motion.div>
                    ) : (
                      <motion.div
                        key="upload"
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        className="flex flex-col items-center gap-2"
                      >
                        <div className="h-12 w-12 rounded-full bg-white/20 flex items-center justify-center backdrop-blur-sm">
                          <Upload className="h-6 w-6 text-white" />
                        </div>
                        <span className="text-sm text-white/90 font-medium">Click to upload</span>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>

              {/* Hidden file input */}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
                aria-label="Upload profile image"
              />

              {/* Decorative ring behind - more prominent */}
              <div className="absolute -inset-4 rounded-full border-[3px] border-dashed border-[#FF7A00]/35 -z-10" />
              {/* Second decorative ring for extra visual depth */}
              <div className="absolute -inset-8 rounded-full border-2 border-dashed border-[#FF7A00]/15 -z-20" />

              {/* Floating badge */}
              <motion.div
                className="absolute -bottom-2 left-1/2 -translate-x-1/2 glass-card rounded-xl px-4 py-3 shadow-lg"
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
              >
                <div className="flex items-center gap-2">
                  <div className="h-2.5 w-2.5 rounded-full bg-green-500 animate-pulse" />
                  <span className="text-xs font-medium text-foreground">Available for hire</span>
                </div>
              </motion.div>
            </div>

            {/* Quick info cards below image on mobile */}
            <div className="mt-8 w-full lg:hidden">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {quickInfo.map((info, index) => (
                  <motion.div
                    key={info.label}
                    initial={{ opacity: 0, y: 20 }}
                    animate={leftInView ? { opacity: 1, y: 0 } : {}}
                    transition={{ delay: 0.3 + index * 0.1, duration: 0.5 }}
                    className="glass-card rounded-xl p-4 flex items-center gap-3 hover:border-[#FF7A00]/30 transition-colors"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#FF7A00]/10">
                      <info.icon className="h-4 w-4 text-[#FF7A00]" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs text-muted-foreground">{info.label}</p>
                      <p className="text-sm font-medium text-foreground truncate">{info.value}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Right Column - Content */}
          <motion.div
            ref={rightRef}
            initial={{ opacity: 0, x: 60 }}
            animate={rightInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.7, ease: 'easeOut', delay: 0.2 }}
            className="space-y-6"
          >
            {/* Professional Summary */}
            <div>
              <h3 className="text-xl sm:text-2xl font-semibold text-foreground mb-3">
                Professional Summary
              </h3>
              <p className="text-muted-foreground leading-relaxed text-sm sm:text-base">
                I am a motivated and innovative IT student with a deep passion for technology
                and design. My journey in software development has equipped me with skills in
                building responsive web applications, crafting intuitive user interfaces, and
                solving complex problems through code. I thrive in collaborative environments
                where creativity meets technical excellence, and I&apos;m always eager to learn
                new technologies and methodologies to deliver impactful solutions.
              </p>
            </div>

            {/* Education */}
            <div>
              <h3 className="text-xl sm:text-2xl font-semibold text-foreground mb-3 flex items-center gap-2">
                <GraduationCap className="h-5 w-5 text-[#FF7A00]" />
                Education
              </h3>
              <div className="space-y-3">
                {education.map((edu, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: 30 }}
                    animate={rightInView ? { opacity: 1, x: 0 } : {}}
                    transition={{ delay: 0.4 + index * 0.1, duration: 0.5 }}
                    className="glass-card rounded-xl p-4 sm:p-5 hover:border-[#FF7A00]/20 transition-colors"
                  >
                    <h4 className="font-semibold text-foreground text-sm sm:text-base">{edu.degree}</h4>
                    <p className="text-muted-foreground text-sm mt-1">{edu.institution}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="inline-flex items-center rounded-full bg-[#FF7A00]/10 px-2.5 py-0.5 text-xs font-medium text-[#FF7A00]">
                        {edu.period}
                      </span>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Career Goals */}
            <div>
              <h3 className="text-xl sm:text-2xl font-semibold text-foreground mb-3 flex items-center gap-2">
                <Target className="h-5 w-5 text-[#FF7A00]" />
                Career Goals
              </h3>
              <div className="glass-card rounded-xl p-4 sm:p-5">
                <ul className="space-y-3">
                  {[
                    'Become a full-stack software engineer building scalable applications',
                    'Specialize in UI/UX design with a focus on accessibility and inclusivity',
                    'Contribute to open-source projects and the developer community',
                    'Lead tech teams and mentor aspiring developers',
                  ].map((goal, index) => (
                    <motion.li
                      key={index}
                      initial={{ opacity: 0, x: 20 }}
                      animate={rightInView ? { opacity: 1, x: 0 } : {}}
                      transition={{ delay: 0.6 + index * 0.1, duration: 0.4 }}
                      className="flex items-start gap-3 text-sm sm:text-base text-muted-foreground"
                    >
                      <Briefcase className="h-4 w-4 text-[#FF7A00] mt-0.5 shrink-0" />
                      <span>{goal}</span>
                    </motion.li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Quick info cards - desktop only */}
            <div className="hidden lg:block">
              <h3 className="text-xl sm:text-2xl font-semibold text-foreground mb-3">
                Quick Info
              </h3>
              <div className="grid grid-cols-2 gap-3">
                {quickInfo.map((info, index) => (
                  <motion.div
                    key={info.label}
                    initial={{ opacity: 0, y: 20 }}
                    animate={rightInView ? { opacity: 1, y: 0 } : {}}
                    transition={{ delay: 0.8 + index * 0.1, duration: 0.5 }}
                    className="glass-card rounded-xl p-4 flex items-center gap-3 hover:border-[#FF7A00]/30 transition-colors"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#FF7A00]/10">
                      <info.icon className="h-4 w-4 text-[#FF7A00]" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs text-muted-foreground">{info.label}</p>
                      <p className="text-sm font-medium text-foreground truncate">{info.value}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
