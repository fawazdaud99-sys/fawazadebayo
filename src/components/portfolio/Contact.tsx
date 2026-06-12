'use client';

import { useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import {
  Send,
  Phone,
  Mail,
  MapPin,
  MessageCircle,
  Github,
  Linkedin,
  Twitter,
  Loader2,
  CheckCircle2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

// ─── Contact info data ────────────────────────────────────────────
const contactInfo = [
  {
    icon: Phone,
    label: 'Phone',
    value: '+225 05 00 60 36 77',
    href: 'tel:+2250500603677',
    color: '#FF7A00',
  },
  {
    icon: Mail,
    label: 'Email',
    value: 'fawazdaud99@gmail.com',
    href: 'mailto:fawazdaud99@gmail.com',
    color: '#FF7A00',
  },
  {
    icon: MapPin,
    label: 'Location',
    value: 'Côte d\u2019Ivoire',
    href: null,
    color: '#FF7A00',
  },
];

const quickActions = [
  {
    label: 'Call',
    icon: Phone,
    href: 'tel:+2250500603677',
    color: '#22c55e',
  },
  {
    label: 'Email',
    icon: Mail,
    href: 'mailto:fawazdaud99@gmail.com',
    color: '#3b82f6',
  },
  {
    label: 'WhatsApp',
    icon: MessageCircle,
    href: 'https://wa.me/2250500603677',
    color: '#25D366',
  },
];

const socialLinks = [
  { icon: Github, href: 'https://github.com', label: 'GitHub' },
  { icon: Linkedin, href: 'https://linkedin.com', label: 'LinkedIn' },
  { icon: Twitter, href: 'https://twitter.com', label: 'Twitter' },
];

// ─── Animation variants ───────────────────────────────────────────
const containerVariants = {
  hidden: { opacity: 0, y: 40 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: 'easeOut', staggerChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: 'easeOut' },
  },
};

// ─── Form state type ──────────────────────────────────────────────
interface FormData {
  name: string;
  email: string;
  subject: string;
  message: string;
}

interface FormErrors {
  name?: string;
  email?: string;
  subject?: string;
  message?: string;
}

// ─── Main Contact Section ─────────────────────────────────────────
export default function Contact() {
  const sectionRef = useRef<HTMLElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: '-100px' });

  const formRef = useRef<HTMLDivElement>(null);
  const formInView = useInView(formRef, { once: true, margin: '-50px' });

  const infoRef = useRef<HTMLDivElement>(null);
  const infoInView = useInView(infoRef, { once: true, margin: '-50px' });

  const [formData, setFormData] = useState<FormData>({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email';
    }
    if (!formData.subject.trim()) {
      newErrors.subject = 'Subject is required';
    }
    if (!formData.message.trim()) {
      newErrors.message = 'Message is required';
    } else if (formData.message.trim().length < 10) {
      newErrors.message = 'Message must be at least 10 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear error on change
    if (errors[name as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setSubmitting(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        toast.success('Message sent successfully!', {
          description: "Thank you for reaching out. I'll get back to you soon!",
        });
        setFormData({ name: '', email: '', subject: '', message: '' });
        setSubmitted(true);
        setTimeout(() => setSubmitted(false), 5000);
      } else {
        const data = await res.json();
        toast.error('Failed to send message', {
          description: data.error || 'Please try again later.',
        });
      }
    } catch {
      toast.error('Something went wrong', {
        description: 'Please check your connection and try again.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      ref={sectionRef}
      className="relative py-20 sm:py-28 md:py-32 bg-muted/30"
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
            Get In <span className="text-[#FF7A00]">Touch</span>
          </h2>
          <div className="mx-auto h-1 w-20 rounded-full bg-[#FF7A00]" />
          <p className="mt-4 text-muted-foreground text-sm sm:text-base max-w-xl mx-auto">
            Have a project in mind or want to collaborate? Feel free to reach out — I&apos;d love to hear from you.
          </p>
        </motion.div>

        {/* Two-column layout */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 lg:gap-12">
          {/* Left Column - Contact Form */}
          <motion.div
            ref={formRef}
            variants={containerVariants}
            initial="hidden"
            animate={formInView ? 'visible' : 'hidden'}
            className="lg:col-span-3"
          >
            <div className="glass-card rounded-2xl p-6 sm:p-8 relative overflow-hidden">
              {/* Decorative gradient accent */}
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#FF7A00] via-[#FF9A44] to-[#FF7A00]/50" />

              <h3 className="text-xl sm:text-2xl font-bold text-foreground mb-6">
                Send me a message
              </h3>

              {submitted ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex flex-col items-center justify-center py-12 text-center"
                >
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-green-500/10 mb-4">
                    <CheckCircle2 className="h-8 w-8 text-green-500" />
                  </div>
                  <h4 className="text-lg font-semibold text-foreground mb-2">
                    Message Sent!
                  </h4>
                  <p className="text-muted-foreground text-sm max-w-sm">
                    Thank you for reaching out. I&apos;ll get back to you as soon as possible.
                  </p>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  {/* Name & Email row */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <motion.div variants={itemVariants} className="space-y-2">
                      <Label
                        htmlFor="name"
                        className="text-sm font-medium text-foreground"
                      >
                        Name <span className="text-[#FF7A00]">*</span>
                      </Label>
                      <Input
                        id="name"
                        name="name"
                        placeholder="Your name"
                        value={formData.name}
                        onChange={handleChange}
                        className={`glass-card border-muted-foreground/15 focus:border-[#FF7A00]/50 focus:ring-[#FF7A00]/20 h-11 ${
                          errors.name ? 'border-destructive' : ''
                        }`}
                      />
                      {errors.name && (
                        <p className="text-xs text-destructive">{errors.name}</p>
                      )}
                    </motion.div>

                    <motion.div variants={itemVariants} className="space-y-2">
                      <Label
                        htmlFor="email"
                        className="text-sm font-medium text-foreground"
                      >
                        Email <span className="text-[#FF7A00]">*</span>
                      </Label>
                      <Input
                        id="email"
                        name="email"
                        type="email"
                        placeholder="your@email.com"
                        value={formData.email}
                        onChange={handleChange}
                        className={`glass-card border-muted-foreground/15 focus:border-[#FF7A00]/50 focus:ring-[#FF7A00]/20 h-11 ${
                          errors.email ? 'border-destructive' : ''
                        }`}
                      />
                      {errors.email && (
                        <p className="text-xs text-destructive">{errors.email}</p>
                      )}
                    </motion.div>
                  </div>

                  {/* Subject */}
                  <motion.div variants={itemVariants} className="space-y-2">
                    <Label
                      htmlFor="subject"
                      className="text-sm font-medium text-foreground"
                    >
                      Subject <span className="text-[#FF7A00]">*</span>
                    </Label>
                    <Input
                      id="subject"
                      name="subject"
                      placeholder="What's this about?"
                      value={formData.subject}
                      onChange={handleChange}
                      className={`glass-card border-muted-foreground/15 focus:border-[#FF7A00]/50 focus:ring-[#FF7A00]/20 h-11 ${
                        errors.subject ? 'border-destructive' : ''
                      }`}
                    />
                    {errors.subject && (
                      <p className="text-xs text-destructive">{errors.subject}</p>
                    )}
                  </motion.div>

                  {/* Message */}
                  <motion.div variants={itemVariants} className="space-y-2">
                    <Label
                      htmlFor="message"
                      className="text-sm font-medium text-foreground"
                    >
                      Message <span className="text-[#FF7A00]">*</span>
                    </Label>
                    <Textarea
                      id="message"
                      name="message"
                      placeholder="Tell me about your project or idea..."
                      rows={5}
                      value={formData.message}
                      onChange={handleChange}
                      className={`glass-card border-muted-foreground/15 focus:border-[#FF7A00]/50 focus:ring-[#FF7A00]/20 resize-none ${
                        errors.message ? 'border-destructive' : ''
                      }`}
                    />
                    {errors.message && (
                      <p className="text-xs text-destructive">{errors.message}</p>
                    )}
                  </motion.div>

                  {/* Submit Button */}
                  <motion.div variants={itemVariants}>
                    <Button
                      type="submit"
                      size="lg"
                      disabled={submitting}
                      className="w-full sm:w-auto bg-[#FF7A00] hover:bg-[#FF7A00]/90 text-white font-semibold shadow-lg shadow-[#FF7A00]/25 gap-2 h-12 px-8"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="h-5 w-5 animate-spin" />
                          Sending...
                        </>
                      ) : (
                        <>
                          <Send className="h-5 w-5" />
                          Send Message
                        </>
                      )}
                    </Button>
                  </motion.div>
                </form>
              )}
            </div>
          </motion.div>

          {/* Right Column - Contact Info */}
          <motion.div
            ref={infoRef}
            variants={containerVariants}
            initial="hidden"
            animate={infoInView ? 'visible' : 'hidden'}
            className="lg:col-span-2 space-y-6"
          >
            {/* Contact Info Cards */}
            <div className="space-y-4">
              {contactInfo.map((info, index) => (
                <motion.div
                  key={info.label}
                  variants={itemVariants}
                  custom={index}
                >
                  {info.href ? (
                    <a
                      href={info.href}
                      className="glass-card rounded-xl p-4 sm:p-5 flex items-center gap-4 hover:border-[#FF7A00]/30 transition-all group block"
                    >
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#FF7A00]/10 border border-[#FF7A00]/20 group-hover:bg-[#FF7A00]/20 transition-colors">
                        <info.icon className="h-5 w-5 text-[#FF7A00]" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs text-muted-foreground mb-0.5">
                          {info.label}
                        </p>
                        <p className="text-sm font-medium text-foreground truncate group-hover:text-[#FF7A00] transition-colors">
                          {info.value}
                        </p>
                      </div>
                    </a>
                  ) : (
                    <div className="glass-card rounded-xl p-4 sm:p-5 flex items-center gap-4">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#FF7A00]/10 border border-[#FF7A00]/20">
                        <info.icon className="h-5 w-5 text-[#FF7A00]" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs text-muted-foreground mb-0.5">
                          {info.label}
                        </p>
                        <p className="text-sm font-medium text-foreground truncate">
                          {info.value}
                        </p>
                      </div>
                    </div>
                  )}
                </motion.div>
              ))}
            </div>

            {/* Quick Contact Buttons */}
            <motion.div variants={itemVariants}>
              <h4 className="text-sm font-semibold text-foreground mb-3">
                Quick Contact
              </h4>
              <div className="flex gap-3">
                {quickActions.map((action) => (
                  <motion.a
                    key={action.label}
                    href={action.href}
                    target={action.label === 'WhatsApp' ? '_blank' : undefined}
                    rel={
                      action.label === 'WhatsApp'
                        ? 'noopener noreferrer'
                        : undefined
                    }
                    whileHover={{ scale: 1.05, y: -2 }}
                    whileTap={{ scale: 0.95 }}
                    className="flex-1 glass-card rounded-xl p-3 flex flex-col items-center gap-2 hover:border-[#FF7A00]/30 transition-colors group"
                  >
                    <div
                      className="flex h-10 w-10 items-center justify-center rounded-full transition-colors"
                      style={{
                        backgroundColor: `${action.color}15`,
                        color: action.color,
                      }}
                    >
                      <action.icon className="h-5 w-5" />
                    </div>
                    <span className="text-xs font-medium text-muted-foreground group-hover:text-foreground transition-colors">
                      {action.label}
                    </span>
                  </motion.a>
                ))}
              </div>
            </motion.div>

            {/* Social Links */}
            <motion.div variants={itemVariants}>
              <h4 className="text-sm font-semibold text-foreground mb-3">
                Follow Me
              </h4>
              <div className="flex gap-3">
                {socialLinks.map((social) => (
                  <motion.a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    whileHover={{ scale: 1.1, y: -3 }}
                    whileTap={{ scale: 0.9 }}
                    className="flex h-11 w-11 items-center justify-center rounded-xl glass-card text-muted-foreground hover:text-[#FF7A00] hover:border-[#FF7A00]/30 transition-colors"
                    aria-label={social.label}
                  >
                    <social.icon className="h-5 w-5" />
                  </motion.a>
                ))}
              </div>
            </motion.div>

            {/* Availability indicator */}
            <motion.div variants={itemVariants}>
              <div className="glass-card rounded-xl p-4 flex items-center gap-3">
                <div className="h-3 w-3 rounded-full bg-green-500 animate-pulse" />
                <div>
                  <p className="text-sm font-medium text-foreground">
                    Available for work
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Typically responds within 24 hours
                  </p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
