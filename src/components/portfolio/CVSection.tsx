'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, useInView, AnimatePresence } from 'framer-motion';
import {
  Download,
  Eye,
  FileText,
  Clock,
  TrendingUp,
  AlertCircle,
  X,
  Loader2,
  ZoomIn,
  ZoomOut,
  Maximize2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';

// ─── Types ────────────────────────────────────────────────────────
interface CVData {
  id: string;
  filename: string;
  originalName: string;
  version: string;
  active: boolean;
  downloadCount: number;
  createdAt: string;
  updatedAt: string;
}

// ─── Animation variants ───────────────────────────────────────────
const containerVariants = {
  hidden: { opacity: 0, y: 40 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: 'easeOut' },
  },
};

const cardVariants = {
  hidden: { opacity: 0, scale: 0.95, y: 30 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { duration: 0.5, ease: 'easeOut' },
  },
};

// ─── Loading Skeleton ─────────────────────────────────────────────
function CVSkeleton() {
  return (
    <div className="glass-card rounded-2xl p-6 sm:p-8 max-w-2xl mx-auto">
      <div className="flex items-start gap-5">
        <Skeleton className="h-16 w-16 rounded-xl shrink-0" />
        <div className="flex-1 space-y-3">
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-4 w-24" />
        </div>
      </div>
      <div className="mt-6 flex gap-3">
        <Skeleton className="h-11 w-36 rounded-md" />
        <Skeleton className="h-11 w-28 rounded-md" />
      </div>
    </div>
  );
}

// ─── PDF Viewer Modal ─────────────────────────────────────────────
function PDFViewerModal({
  isOpen,
  onClose,
  cvData,
}: {
  isOpen: boolean;
  onClose: () => void;
  cvData: CVData | null;
}) {
  const [zoom, setZoom] = useState(100);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !cvData) return null;

  const pdfUrl = `/uploads/cv/${cvData.filename}`;

  const handleZoomIn = () => setZoom((prev) => Math.min(prev + 25, 200));
  const handleZoomOut = () => setZoom((prev) => Math.max(prev - 25, 50));
  const handleResetZoom = () => setZoom(100);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] flex flex-col bg-black/90 backdrop-blur-sm"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3 bg-background/95 border-b border-border/50">
          <div className="flex items-center gap-3">
            <FileText className="h-5 w-5 text-[#FF7A00]" />
            <div>
              <h3 className="font-semibold text-foreground text-sm sm:text-base truncate max-w-[200px] sm:max-w-none">
                {cvData.originalName}
              </h3>
              <p className="text-xs text-muted-foreground">v{cvData.version}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {/* Zoom controls */}
            <div className="hidden sm:flex items-center gap-1 bg-muted/50 rounded-lg px-2 py-1">
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                onClick={handleZoomOut}
                disabled={zoom <= 50}
              >
                <ZoomOut className="h-4 w-4" />
              </Button>
              <button
                onClick={handleResetZoom}
                className="text-xs font-medium text-foreground px-2 min-w-[50px] text-center"
              >
                {zoom}%
              </button>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                onClick={handleZoomIn}
                disabled={zoom >= 200}
              >
                <ZoomIn className="h-4 w-4" />
              </Button>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => {
                /* fullscreen not needed for iframe */
              }}
            >
              <Maximize2 className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={onClose}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* PDF Content */}
        <div className="flex-1 overflow-auto flex items-start justify-center p-4">
          <div
            style={{
              transform: `scale(${zoom / 100})`,
              transformOrigin: 'top center',
              transition: 'transform 0.2s ease',
            }}
          >
            <iframe
              ref={iframeRef}
              src={pdfUrl}
              className="bg-white rounded-lg shadow-2xl"
              style={{
                width: '792px',
                height: '1122px',
                border: 'none',
              }}
              title={cvData.originalName}
            />
          </div>
        </div>

        {/* Footer with download button */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3 bg-background/95 border-t border-border/50">
          <p className="text-xs text-muted-foreground">
            {cvData.downloadCount} {cvData.downloadCount === 1 ? 'download' : 'downloads'} to date
          </p>
          <Button
            onClick={async () => {
              const link = document.createElement('a');
              link.href = `/api/cv/download/${cvData.id}`;
              link.download = cvData.originalName;
              document.body.appendChild(link);
              link.click();
              document.body.removeChild(link);
              toast.success('CV download started!');
            }}
            className="bg-[#FF7A00] hover:bg-[#FF7A00]/90 text-white gap-2"
          >
            <Download className="h-4 w-4" />
            Download PDF
          </Button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

// ─── Main CV Section ──────────────────────────────────────────────
export default function CVSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: '-100px' });

  const [cvData, setCvData] = useState<CVData | null>(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [showViewer, setShowViewer] = useState(false);

  useEffect(() => {
    async function fetchCV() {
      try {
        const res = await fetch('/api/cv');
        if (res.ok) {
          const data = await res.json();
          if (data && data.id) {
            setCvData(data);
          }
        }
      } catch {
        // Silently handle fetch errors
      } finally {
        setLoading(false);
      }
    }
    fetchCV();
  }, []);

  const handleDownload = async () => {
    if (!cvData) return;
    setDownloading(true);
    try {
      // Use the download API endpoint which increments count + forces download
      const link = document.createElement('a');
      link.href = `/api/cv/download/${cvData.id}`;
      link.download = cvData.originalName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success('CV download started!');
      // Update local download count after a brief delay for the API to process
      setTimeout(async () => {
        const res = await fetch('/api/cv');
        if (res.ok) {
          const data = await res.json();
          if (data && data.id) {
            setCvData(data);
          }
        }
      }, 1000);
    } catch {
      toast.error('Something went wrong. Please try again.');
    } finally {
      setDownloading(false);
    }
  };

  const handleView = () => {
    if (!cvData) return;
    setShowViewer(true);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <>
      <section
        id="cv"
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
              My <span className="text-[#FF7A00]">Resume</span>
            </h2>
            <div className="mx-auto h-1 w-20 rounded-full bg-[#FF7A00]" />
            <p className="mt-4 text-muted-foreground text-sm sm:text-base max-w-xl mx-auto">
              Download my latest resume to learn more about my experience, skills, and qualifications.
            </p>
          </motion.div>

          {/* Loading State */}
          {loading && <CVSkeleton />}

          {/* CV Available */}
          {!loading && cvData && (
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate={isInView ? 'visible' : 'hidden'}
              className="max-w-2xl mx-auto"
            >
              <motion.div
                variants={cardVariants}
                className="glass-card rounded-2xl p-6 sm:p-8 relative overflow-hidden group"
              >
                {/* Decorative gradient accent */}
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#FF7A00] via-[#FF9A44] to-[#FF7A00]/50" />
                
                {/* Glow effect on hover */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none bg-gradient-to-br from-[#FF7A00]/5 to-transparent" />

                <div className="relative z-10">
                  {/* CV File Preview Card */}
                  <div className="flex items-start gap-5 mb-6">
                    {/* File Icon */}
                    <motion.div
                      className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-[#FF7A00]/10 border border-[#FF7A00]/20"
                      whileHover={{ scale: 1.05, rotate: 3 }}
                      transition={{ duration: 0.2 }}
                    >
                      <FileText className="h-8 w-8 text-[#FF7A00]" />
                    </motion.div>

                    {/* CV Info */}
                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg sm:text-xl font-bold text-foreground truncate">
                        {cvData.originalName}
                      </h3>
                      <div className="flex flex-wrap items-center gap-2 mt-1.5">
                        <Badge
                          variant="secondary"
                          className="text-xs bg-[#FF7A00]/10 text-[#FF7A00] border-[#FF7A00]/20"
                        >
                          v{cvData.version}
                        </Badge>
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          Updated {formatDate(cvData.updatedAt)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Download Stats */}
                  <div className="flex items-center gap-2 mb-6 px-4 py-3 rounded-xl bg-muted/50 border border-border/50">
                    <TrendingUp className="h-4 w-4 text-[#FF7A00] shrink-0" />
                    <span className="text-sm text-muted-foreground">
                      <span className="font-semibold text-foreground">
                        {cvData.downloadCount}
                      </span>{' '}
                      {cvData.downloadCount === 1 ? 'download' : 'downloads'} to
                      date
                    </span>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-col sm:flex-row gap-3">
                    <motion.div
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="flex-1"
                    >
                      <Button
                        size="lg"
                        onClick={handleDownload}
                        disabled={downloading}
                        className="w-full bg-[#FF7A00] hover:bg-[#FF7A00]/90 text-white font-semibold shadow-lg shadow-[#FF7A00]/25 gap-2 h-12"
                      >
                        {downloading ? (
                          <Loader2 className="h-5 w-5 animate-spin" />
                        ) : (
                          <Download className="h-5 w-5" />
                        )}
                        {downloading ? 'Downloading...' : 'Download CV'}
                      </Button>
                    </motion.div>

                    <motion.div
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="flex-1"
                    >
                      <Button
                        size="lg"
                        variant="outline"
                        onClick={handleView}
                        className="w-full border-[#FF7A00]/40 text-[#FF7A00] hover:bg-[#FF7A00]/10 hover:border-[#FF7A00] font-semibold gap-2 h-12 bg-transparent"
                      >
                        <Eye className="h-5 w-5" />
                        View CV
                      </Button>
                    </motion.div>
                  </div>
                </div>
              </motion.div>

              {/* Additional Info Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
                {[
                  {
                    label: 'Format',
                    value: cvData.originalName
                      .split('.')
                      .pop()
                      ?.toUpperCase() || 'PDF',
                    icon: FileText,
                  },
                  {
                    label: 'Version',
                    value: `v${cvData.version}`,
                    icon: TrendingUp,
                  },
                  {
                    label: 'Downloads',
                    value: cvData.downloadCount.toString(),
                    icon: Download,
                  },
                ].map((item, index) => (
                  <motion.div
                    key={item.label}
                    initial={{ opacity: 0, y: 20 }}
                    animate={isInView ? { opacity: 1, y: 0 } : {}}
                    transition={{ delay: 0.4 + index * 0.1, duration: 0.4 }}
                    className="glass-card rounded-xl p-4 text-center hover:border-[#FF7A00]/30 transition-colors"
                  >
                    <item.icon className="h-5 w-5 text-[#FF7A00] mx-auto mb-2" />
                    <p className="text-xs text-muted-foreground">{item.label}</p>
                    <p className="text-sm font-semibold text-foreground">
                      {item.value}
                    </p>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {/* CV Coming Soon */}
          {!loading && !cvData && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={isInView ? { opacity: 1, scale: 1 } : {}}
              transition={{ duration: 0.5 }}
              className="max-w-md mx-auto text-center"
            >
              <div className="glass-card rounded-2xl p-8 sm:p-10 relative overflow-hidden">
                {/* Decorative gradient accent */}
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#FF7A00] via-[#FF9A44] to-[#FF7A00]/50" />

                <motion.div
                  animate={{ y: [0, -8, 0] }}
                  transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                  className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-[#FF7A00]/10 border border-[#FF7A00]/20"
                >
                  <FileText className="h-10 w-10 text-[#FF7A00]/60" />
                </motion.div>

                <h3 className="text-xl font-bold text-foreground mb-2">
                  CV Coming Soon
                </h3>
                <p className="text-muted-foreground text-sm leading-relaxed mb-6">
                  My resume is being prepared and will be available for download
                  soon. Check back later or contact me directly for more
                  information.
                </p>

                <div className="flex items-center justify-center gap-2 text-[#FF7A00]">
                  <AlertCircle className="h-4 w-4" />
                  <span className="text-sm font-medium">
                    Currently being updated
                  </span>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </section>

      {/* PDF Viewer Modal */}
      <PDFViewerModal
        isOpen={showViewer}
        onClose={() => setShowViewer(false)}
        cvData={cvData}
      />
    </>
  );
}
