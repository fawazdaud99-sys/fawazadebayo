'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { motion, useInView, AnimatePresence } from 'framer-motion';
import { Search, Palette, Star, X, Eye, Tag, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';

// ─── Types ────────────────────────────────────────────────────────
interface Design {
  id: string;
  title: string;
  description: string | null;
  category: string;
  tags: string;
  images: string;
  featured: boolean;
  published: boolean;
  order: number;
}

type FilterCategory = 'all' | 'ui-ux' | 'branding' | 'graphic-design';

// ─── Filter config ────────────────────────────────────────────────
const filterCategories: { id: FilterCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'ui-ux', label: 'UI/UX' },
  { id: 'branding', label: 'Branding' },
  { id: 'graphic-design', label: 'Graphic Design' },
];

// ─── Category gradients ───────────────────────────────────────────
const categoryGradients: Record<string, string> = {
  'ui-ux': 'from-[#FF7A00] via-[#FF9A44] to-[#FFB366]',
  branding: 'from-[#0a192f] via-[#1a3a5f] to-[#2a5a8f]',
  'graphic-design': 'from-[#FF7A00] via-[#FF5500] to-[#0a192f]',
};

const categoryLabels: Record<string, string> = {
  'ui-ux': 'UI/UX',
  branding: 'Branding',
  'graphic-design': 'Graphic Design',
};

// ─── Animation variants ───────────────────────────────────────────
const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
};

const cardVariants = {
  hidden: { opacity: 0, y: 40, scale: 0.95 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.45, ease: 'easeOut' },
  },
  exit: {
    opacity: 0,
    scale: 0.9,
    transition: { duration: 0.25 },
  },
};

// ─── Loading Skeleton ─────────────────────────────────────────────
function DesignSkeleton() {
  return (
    <div className="glass-card rounded-2xl overflow-hidden">
      <Skeleton className="w-full aspect-[4/3] rounded-none" />
    </div>
  );
}

// ─── Design Card ──────────────────────────────────────────────────
function DesignCard({
  design,
  index,
  onClick,
}: {
  design: Design;
  index: number;
  onClick: () => void;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(cardRef, { once: true, margin: '-30px' });

  const tags: string[] = design.tags ? JSON.parse(design.tags) : [];
  const images: string[] = design.images ? JSON.parse(design.images) : [];
  const gradient = categoryGradients[design.category] || categoryGradients['ui-ux'];
  const label = categoryLabels[design.category] || design.category;

  const coverImage = images.length > 0 ? images[0] : null;

  return (
    <motion.div
      ref={cardRef}
      variants={cardVariants}
      initial="hidden"
      animate={isInView ? 'visible' : 'hidden'}
      custom={index}
      layout
    >
      <motion.div
        className="glass-card rounded-2xl overflow-hidden group cursor-pointer relative flex flex-col"
        whileHover={{ y: -4, boxShadow: '0 16px 40px rgba(0,0,0,0.12)' }}
        transition={{ duration: 0.3 }}
        onClick={onClick}
      >
        {/* Image container — auto height, no cropping */}
        <div className="relative w-full overflow-hidden bg-muted/50">
          {coverImage ? (
            <img
              src={coverImage}
              alt={design.title}
              className="w-full h-auto object-contain transition-transform duration-700 group-hover:scale-[1.03]"
              loading="lazy"
            />
          ) : (
            <div
              className={`w-full aspect-[4/3] bg-gradient-to-br ${gradient} flex items-center justify-center transition-transform duration-700 group-hover:scale-110`}
            >
              <Palette className="h-12 w-12 text-white/40" />
            </div>
          )}

          {/* Featured badge */}
          {design.featured && (
            <div className="absolute top-3 left-3 z-20">
              <Badge className="bg-[#FF7A00] text-white border-none text-xs font-medium gap-1 shadow-md">
                <Star className="h-3 w-3 fill-current" />
                Featured
              </Badge>
            </div>
          )}

          {/* Category badge */}
          <div className="absolute top-3 right-3 z-20">
            <Badge className="bg-black/50 text-white border-none text-xs font-medium backdrop-blur-sm">
              {label}
            </Badge>
          </div>

          {/* Image count badge */}
          {images.length > 1 && (
            <div className="absolute bottom-3 right-3 z-20">
              <Badge className="bg-black/50 text-white border-none text-xs font-medium backdrop-blur-sm gap-1">
                <Eye className="h-3 w-3" />
                {images.length} images
              </Badge>
            </div>
          )}

          {/* Hover overlay */}
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors duration-300 flex items-center justify-center opacity-0 group-hover:opacity-100">
            <div className="bg-[#FF7A00] text-white rounded-full p-3 shadow-lg transform scale-75 group-hover:scale-100 transition-transform duration-300">
              <Eye className="h-5 w-5" />
            </div>
          </div>
        </div>

        {/* Card info — always visible below image */}
        <div className="p-4 space-y-2">
          <h3 className="font-bold text-sm sm:text-base text-foreground line-clamp-2">
            {design.title}
          </h3>

          {tags.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {tags.slice(0, 3).map((tag) => (
                <Badge
                  key={tag}
                  variant="secondary"
                  className="text-xs px-2 py-0.5 bg-[#FF7A00]/10 text-[#FF7A00] border-[#FF7A00]/20"
                >
                  <Tag className="h-2.5 w-2.5 mr-1" />
                  {tag}
                </Badge>
              ))}
              {tags.length > 3 && (
                <Badge
                  variant="secondary"
                  className="text-xs px-2 py-0.5 bg-muted text-muted-foreground"
                >
                  +{tags.length - 3}
                </Badge>
              )}
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

// ─── Design Detail Dialog ─────────────────────────────────────────
function DesignDialog({
  design,
  open,
  onClose,
}: {
  design: Design | null;
  open: boolean;
  onClose: () => void;
}) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const goToPrev = useCallback(() => {
    if (!design) return;
    const images: string[] = design.images ? JSON.parse(design.images) : [];
    setCurrentImageIndex((prev) => (prev > 0 ? prev - 1 : images.length - 1));
  }, [design]);

  const goToNext = useCallback(() => {
    if (!design) return;
    const images: string[] = design.images ? JSON.parse(design.images) : [];
    setCurrentImageIndex((prev) => (prev < images.length - 1 ? prev + 1 : 0));
  }, [design]);

  // Keyboard navigation
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') goToPrev();
      if (e.key === 'ArrowRight') goToNext();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, goToPrev, goToNext]);

  if (!design) return null;

  const tags: string[] = design.tags ? JSON.parse(design.tags) : [];
  const images: string[] = design.images ? JSON.parse(design.images) : [];
  const gradient = categoryGradients[design.category] || categoryGradients['ui-ux'];
  const label = categoryLabels[design.category] || design.category;

  const hasMultipleImages = images.length > 1;

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-4xl max-h-[95vh] overflow-y-auto">
        <DialogTitle className="text-xl font-bold text-foreground">
          {design.title}
        </DialogTitle>
        <DialogDescription className="text-muted-foreground text-sm">
          {design.description || 'No description available.'}
        </DialogDescription>

        {/* Category + Featured */}
        <div className="flex items-center gap-2 flex-wrap">
          <Badge className="bg-[#FF7A00] text-white border-none text-xs">
            {label}
          </Badge>
          {design.featured && (
            <Badge className="bg-[#FF7A00]/10 text-[#FF7A00] border-[#FF7A00]/20 text-xs gap-1">
              <Star className="h-3 w-3 fill-current" />
              Featured
            </Badge>
          )}
          {hasMultipleImages && (
            <Badge variant="secondary" className="text-xs">
              {currentImageIndex + 1} / {images.length}
            </Badge>
          )}
        </div>

        {/* Main image viewer with navigation */}
        <div className="relative rounded-xl overflow-hidden bg-muted/50 mt-2">
          {images.length > 0 ? (
            <>
              {/* Main image — object-contain, no cropping */}
              <div className="flex items-center justify-center min-h-[200px] max-h-[70vh]">
                <img
                  src={images[currentImageIndex]}
                  alt={`${design.title} - Image ${currentImageIndex + 1}`}
                  className="w-full h-full max-h-[70vh] object-contain"
                />
              </div>

              {/* Prev / Next navigation arrows */}
              {hasMultipleImages && (
                <>
                  <button
                    onClick={goToPrev}
                    className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white rounded-full p-2 backdrop-blur-sm transition-colors z-10"
                    aria-label="Previous image"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    onClick={goToNext}
                    className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white rounded-full p-2 backdrop-blur-sm transition-colors z-10"
                    aria-label="Next image"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </>
          ) : (
            <div
              className={`w-full aspect-video bg-gradient-to-br ${gradient} flex items-center justify-center`}
            >
              <Palette className="h-20 w-20 text-white/30" />
            </div>
          )}
        </div>

        {/* Thumbnail strip for navigation */}
        {hasMultipleImages && (
          <div className="flex gap-2 overflow-x-auto py-2 scrollbar-thin">
            {images.map((img, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentImageIndex(idx)}
                className={`shrink-0 rounded-lg overflow-hidden border-2 transition-all duration-200 ${
                  idx === currentImageIndex
                    ? 'border-[#FF7A00] shadow-md shadow-[#FF7A00]/25 scale-105'
                    : 'border-transparent opacity-60 hover:opacity-100 hover:border-muted-foreground/30'
                }`}
                aria-label={`View image ${idx + 1}`}
              >
                <img
                  src={img}
                  alt={`${design.title} thumbnail ${idx + 1}`}
                  className="w-16 h-16 sm:w-20 sm:h-20 object-cover"
                />
              </button>
            ))}
          </div>
        )}

        {/* Tags */}
        {tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-1">
            {tags.map((tag) => (
              <Badge
                key={tag}
                variant="secondary"
                className="text-xs px-3 py-1 bg-[#FF7A00]/10 text-[#FF7A00] border-[#FF7A00]/20"
              >
                <Tag className="h-3 w-3 mr-1" />
                {tag}
              </Badge>
            ))}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

// ─── Main Design Gallery Section ──────────────────────────────────
export default function DesignGallery() {
  const sectionRef = useRef<HTMLElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: '-100px' });

  const [designs, setDesigns] = useState<Design[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState<FilterCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDesign, setSelectedDesign] = useState<Design | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  useEffect(() => {
    async function fetchDesigns() {
      try {
        const res = await fetch('/api/designs');
        if (res.ok) {
          const data = await res.json();
          setDesigns(data);
        }
      } catch {
        // Silently handle fetch errors
      } finally {
        setLoading(false);
      }
    }
    fetchDesigns();
  }, []);

  const filteredDesigns = designs.filter((d) => {
    const matchesCategory = activeFilter === 'all' || d.category === activeFilter;
    const matchesSearch =
      searchQuery === '' ||
      d.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (d.description && d.description.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (d.tags && d.tags.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  const openDesign = (design: Design) => {
    setSelectedDesign(design);
    setDialogOpen(true);
  };

  const closeDialog = () => {
    setDialogOpen(false);
    setTimeout(() => setSelectedDesign(null), 200);
  };

  return (
    <section
      id="gallery"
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
            Design <span className="text-[#FF7A00]">Gallery</span>
          </h2>
          <div className="mx-auto h-1 w-20 rounded-full bg-[#FF7A00]" />
          <p className="mt-4 text-muted-foreground text-sm sm:text-base max-w-xl mx-auto">
            A curated collection of my design work across UI/UX, branding, and graphic design.
          </p>
        </motion.div>

        {/* Filters + Search */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-10"
        >
          {/* Category filters */}
          <div className="flex flex-wrap justify-center gap-2 sm:gap-3">
            {filterCategories.map((cat) => (
              <Button
                key={cat.id}
                variant={activeFilter === cat.id ? 'default' : 'outline'}
                size="sm"
                onClick={() => setActiveFilter(cat.id)}
                className={
                  activeFilter === cat.id
                    ? 'bg-[#FF7A00] hover:bg-[#FF7A00]/90 text-white shadow-lg shadow-[#FF7A00]/25'
                    : 'border-muted-foreground/20 hover:border-[#FF7A00]/50 hover:text-[#FF7A00]'
                }
              >
                {cat.label}
              </Button>
            ))}
          </div>

          {/* Search */}
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search designs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 h-9 glass-card border-muted-foreground/15 focus:border-[#FF7A00]/50 focus:ring-[#FF7A00]/20"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </motion.div>

        {/* Loading State */}
        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {Array.from({ length: 6 }).map((_, i) => (
              <DesignSkeleton key={i} />
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && filteredDesigns.length === 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center justify-center py-16 text-center"
          >
            <div className="w-20 h-20 rounded-full bg-[#FF7A00]/10 flex items-center justify-center mb-4">
              <Palette className="h-10 w-10 text-[#FF7A00]/50" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">No Designs Found</h3>
            <p className="text-muted-foreground text-sm max-w-sm">
              {searchQuery
                ? 'Try adjusting your search query or filters.'
                : 'Designs will appear here once they are added. Stay tuned!'}
            </p>
          </motion.div>
        )}

        {/* Responsive Grid — auto-height cards */}
        {!loading && filteredDesigns.length > 0 && (
          <AnimatePresence mode="wait">
            <motion.div
              key={`${activeFilter}-${searchQuery}`}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
            >
              {filteredDesigns.map((design, index) => (
                <DesignCard
                  key={design.id}
                  design={design}
                  index={index}
                  onClick={() => openDesign(design)}
                />
              ))}
            </motion.div>
          </AnimatePresence>
        )}
      </div>

      {/* Fullscreen Dialog — key remounts on design change, resetting image index */}
      <DesignDialog
        key={selectedDesign?.id}
        design={selectedDesign}
        open={dialogOpen}
        onClose={closeDialog}
      />
    </section>
  );
}
