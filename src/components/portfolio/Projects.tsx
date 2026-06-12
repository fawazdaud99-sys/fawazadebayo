'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, useInView, AnimatePresence } from 'framer-motion';
import { ExternalLink, Github, FolderOpen, Code2, Monitor, Smartphone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';

// ─── Types ────────────────────────────────────────────────────────
interface Project {
  id: string;
  title: string;
  description: string;
  technologies: string;
  category: string;
  githubUrl: string | null;
  liveUrl: string | null;
  coverImage: string | null;
  galleryImages: string;
  animationStyle: string;
  published: boolean;
  order: number;
}

type FilterCategory = 'all' | 'web' | 'mobile' | 'desktop';

// ─── Filter config ────────────────────────────────────────────────
const filterCategories: { id: FilterCategory; label: string; icon: React.ReactNode }[] = [
  { id: 'all', label: 'All', icon: <FolderOpen className="h-4 w-4" /> },
  { id: 'web', label: 'Web', icon: <Code2 className="h-4 w-4" /> },
  { id: 'mobile', label: 'Mobile', icon: <Smartphone className="h-4 w-4" /> },
  { id: 'desktop', label: 'Desktop', icon: <Monitor className="h-4 w-4" /> },
];

// ─── Category gradients ───────────────────────────────────────────
const categoryGradients: Record<string, string> = {
  web: 'from-[#FF7A00] via-[#FF9A44] to-[#0a192f]',
  mobile: 'from-[#0a192f] via-[#1a3a5f] to-[#FF7A00]',
  desktop: 'from-[#FF7A00] via-[#FF5500] to-[#0a192f]',
};

const categoryIcons: Record<string, React.ReactNode> = {
  web: <Code2 className="h-10 w-10 text-white/70" />,
  mobile: <Smartphone className="h-10 w-10 text-white/70" />,
  desktop: <Monitor className="h-10 w-10 text-white/70" />,
};

// ─── Animation variants ───────────────────────────────────────────
const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.12 } },
};

const cardVariants = {
  hidden: { opacity: 0, y: 50 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: 'easeOut' },
  },
  exit: {
    opacity: 0,
    scale: 0.9,
    transition: { duration: 0.3 },
  },
};

// ─── Loading Skeleton ─────────────────────────────────────────────
function ProjectSkeleton() {
  return (
    <div className="glass-card rounded-2xl overflow-hidden">
      <Skeleton className="h-48 w-full rounded-none" />
      <div className="p-5 space-y-3">
        <Skeleton className="h-6 w-3/4" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
        <div className="flex gap-2 pt-1">
          <Skeleton className="h-6 w-16 rounded-full" />
          <Skeleton className="h-6 w-16 rounded-full" />
          <Skeleton className="h-6 w-16 rounded-full" />
        </div>
        <div className="flex gap-2 pt-2">
          <Skeleton className="h-9 w-24 rounded-md" />
          <Skeleton className="h-9 w-24 rounded-md" />
        </div>
      </div>
    </div>
  );
}

// ─── Project Card ─────────────────────────────────────────────────
function ProjectCard({ project, index }: { project: Project; index: number }) {
  const cardRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(cardRef, { once: true, margin: '-50px' });

  const techs = project.technologies
    ? project.technologies.split(',').map((t) => t.trim())
    : [];
  const gradient = categoryGradients[project.category] || categoryGradients.web;
  const icon = categoryIcons[project.category] || categoryIcons.web;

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
        className="glass-card rounded-2xl overflow-hidden group h-full flex flex-col"
        whileHover={{ y: -6, boxShadow: '0 20px 40px rgba(0,0,0,0.12)' }}
        transition={{ duration: 0.3 }}
      >
        {/* Cover Image / Gradient */}
        <div className="relative h-48 overflow-hidden">
          {project.coverImage ? (
            <img
              src={project.coverImage}
              alt={project.title}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
            />
          ) : (
            <div
              className={`w-full h-full bg-gradient-to-br ${gradient} flex items-center justify-center transition-transform duration-700 group-hover:scale-110`}
            >
              {icon}
            </div>
          )}

          {/* Category badge overlay */}
          <div className="absolute top-3 left-3">
            <Badge className="bg-[#FF7A00] text-white border-none text-xs font-medium capitalize">
              {project.category}
            </Badge>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 flex flex-col p-5">
          <h3 className="text-lg font-bold text-foreground mb-2 group-hover:text-[#FF7A00] transition-colors">
            {project.title}
          </h3>
          <p className="text-muted-foreground text-sm leading-relaxed mb-4 line-clamp-3 flex-1">
            {project.description}
          </p>

          {/* Tech badges */}
          <div className="flex flex-wrap gap-1.5 mb-4">
            {techs.slice(0, 4).map((tech) => (
              <Badge
                key={tech}
                variant="secondary"
                className="text-xs px-2 py-0.5 bg-[#FF7A00]/10 text-[#FF7A00] border-[#FF7A00]/20 hover:bg-[#FF7A00]/20"
              >
                {tech}
              </Badge>
            ))}
            {techs.length > 4 && (
              <Badge variant="secondary" className="text-xs px-2 py-0.5">
                +{techs.length - 4}
              </Badge>
            )}
          </div>

          {/* Action buttons */}
          <div className="flex gap-2">
            {project.githubUrl && (
              <Button
                variant="outline"
                size="sm"
                className="flex-1 text-xs gap-1.5 border-muted-foreground/20 hover:border-[#FF7A00]/50 hover:text-[#FF7A00]"
                asChild
              >
                <a href={project.githubUrl} target="_blank" rel="noopener noreferrer">
                  <Github className="h-3.5 w-3.5" />
                  GitHub
                </a>
              </Button>
            )}
            {project.liveUrl && (
              <Button
                size="sm"
                className="flex-1 text-xs gap-1.5 bg-[#FF7A00] hover:bg-[#FF7A00]/90 text-white"
                asChild
              >
                <a href={project.liveUrl} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="h-3.5 w-3.5" />
                  Live Demo
                </a>
              </Button>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ─── Main Projects Section ────────────────────────────────────────
export default function Projects() {
  const sectionRef = useRef<HTMLElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: '-100px' });

  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState<FilterCategory>('all');

  useEffect(() => {
    async function fetchProjects() {
      try {
        const res = await fetch('/api/projects');
        if (res.ok) {
          const data = await res.json();
          setProjects(data);
        }
      } catch {
        // Silently handle fetch errors
      } finally {
        setLoading(false);
      }
    }
    fetchProjects();
  }, []);

  const filteredProjects =
    activeFilter === 'all'
      ? projects
      : projects.filter((p) => p.category === activeFilter);

  return (
    <section
      id="projects"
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
            My <span className="text-[#FF7A00]">Projects</span>
          </h2>
          <div className="mx-auto h-1 w-20 rounded-full bg-[#FF7A00]" />
          <p className="mt-4 text-muted-foreground text-sm sm:text-base max-w-xl mx-auto">
            A showcase of real-world applications I&apos;ve designed and built.
          </p>
        </motion.div>

        {/* Category Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="flex flex-wrap justify-center gap-2 sm:gap-3 mb-10"
        >
          {filterCategories.map((cat) => (
            <Button
              key={cat.id}
              variant={activeFilter === cat.id ? 'default' : 'outline'}
              size="sm"
              onClick={() => setActiveFilter(cat.id)}
              className={
                activeFilter === cat.id
                  ? 'bg-[#FF7A00] hover:bg-[#FF7A00]/90 text-white shadow-lg shadow-[#FF7A00]/25 gap-1.5'
                  : 'gap-1.5 border-muted-foreground/20 hover:border-[#FF7A00]/50 hover:text-[#FF7A00]'
              }
            >
              {cat.icon}
              {cat.label}
            </Button>
          ))}
        </motion.div>

        {/* Loading State */}
        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <ProjectSkeleton key={i} />
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && filteredProjects.length === 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center justify-center py-16 text-center"
          >
            <div className="w-20 h-20 rounded-full bg-[#FF7A00]/10 flex items-center justify-center mb-4">
              <FolderOpen className="h-10 w-10 text-[#FF7A00]/50" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">No Projects Yet</h3>
            <p className="text-muted-foreground text-sm max-w-sm">
              Projects will appear here once they are added. Stay tuned for exciting work!
            </p>
          </motion.div>
        )}

        {/* Project Grid */}
        {!loading && filteredProjects.length > 0 && (
          <AnimatePresence mode="wait">
            <motion.div
              key={activeFilter}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6"
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
            >
              {filteredProjects.map((project, index) => (
                <ProjectCard key={project.id} project={project} index={index} />
              ))}
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </section>
  );
}
