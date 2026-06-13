'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, useInView, AnimatePresence } from 'framer-motion';
import { Search, Palette, Star, X, Eye, Tag } from 'lucide-react';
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
function DesignSkeleton({ height }: { height: string }) {
  return (
    <div className="glass-card rounded-2xl overflow-hidden">
      <Skeleton className="w-full rounded-none" style={{ height }} />
    </div>
  );
}

// ─── Masonry heights for visual variety ───────────────────────────
const masonryHeights = ['280px', '340px', '240px', '360px', '300px', '260px'];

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
  const height = masonryHeights[index % masonryHeights.length];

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
        className="glass-card rounded-2xl overflow-hidden group cursor-pointer relative"
        style={{ height }}
        whileHover={{ y: -4, boxShadow: '0 16px 40px rgba(0,0,0,0.12)' }}
        transition={{ duration: 0.3 }}
        onClick={onClick}
      >
        {/* Image / Gradient */}
        <div className="absolute inset-0 overflow-hidden">
          {coverImage ? (
            <img
              src={coverImage}
              alt={design.title}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
            />
          ) : (
            <div
              className={`w-full h-full bg-gradient-to-br ${gradient} flex items-center justify-center transition-transform duration-700 group-hover:scale-110`}
            >
              <Palette className="h-12 w-12 text-white/40" />
            </div>
          )}
        </div>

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

        {/* Hover overlay - only covers bottom portion */}
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent h-3/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-5 z-10">
          <h3 className="text-white font-bold text-base sm:text-lg mb-2 line-clamp-2 drop-shadow-lg">
            {design.title}
          </h3>

          {tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mb-3">
              {tags.slice(0, 3).map((tag) => (
                <Badge
                  key={tag}
                  className="bg-white/20 text-white border-none text-xs backdrop-blur-sm"
                >
                  <Tag className="h-2.5 w-2.5 mr-1" />
                  {tag}
                </Badge>
              ))}
            </div>
          )}

          <Button
            size="sm"
            className="bg-[#FF7A00] hover:bg-[#FF7A00]/90 text-white gap-1.5 w-fit text-xs"
          >
            <Eye className="h-3.5 w-3.5" />
            View Design
          </Button>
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
  if (!design) return null;

  const tags: string[] = design.tags ? JSON.parse(design.tags) : [];
  const images: string[] = design.images ? JSON.parse(design.images) : [];
  const gradient = categoryGradients[design.category] || categoryGradients['ui-ux'];
  const label = categoryLabels[design.category] || design.category;

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogTitle className="text-xl font-bold text-foreground">
          {design.title}
        </DialogTitle>
        <DialogDescription className="text-muted-foreground text-sm">
          {design.description || 'No description available.'}
        </DialogDescription>

        {/* Fullscreen image */}
        <div className="rounded-xl overflow-hidden mt-2 aspect-video">
          {images.length > 0 ? (
            <img
              src={images[0]}
              alt={design.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div
              className={`w-full h-full bg-gradient-to-br ${gradient} flex items-center justify-center`}
            >
              <Palette className="h-20 w-20 text-white/30" />
            </div>
          )}
        </div>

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
        </div>

        {/* Tags */}
        {tags.length > 0 && (
          <div className="flex flex-wrap gap-2">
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

        {/* Additional images gallery */}
        {images.length > 1 && (
          <div className="grid grid-cols-3 gap-2 mt-2">
            {images.slice(1).map((img, idx) => (
              <div key={idx} className="aspect-square rounded-lg overflow-hidden">
                <img
                  src={img}
                  alt={`${design.title} ${idx + 2}`}
                  className="w-full h-full object-cover hover:scale-105 transition-transform"
                />
              </div>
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
          <div className="columns-1 sm:columns-2 lg:columns-3 gap-5 space-y-5">
            {Array.from({ length: 6 }).map((_, i) => (
              <DesignSkeleton
                key={i}
                height={masonryHeights[i % masonryHeights.length]}
              />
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

        {/* Masonry Grid */}
        {!loading && filteredDesigns.length > 0 && (
          <AnimatePresence mode="wait">
            <motion.div
              key={`${activeFilter}-${searchQuery}`}
              className="columns-1 sm:columns-2 lg:columns-3 gap-5 space-y-5"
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

      {/* Fullscreen Dialog */}
      <DesignDialog
        design={selectedDesign}
        open={dialogOpen}
        onClose={closeDialog}
      />
    </section>
  );
}
