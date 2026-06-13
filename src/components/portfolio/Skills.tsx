'use client';

import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { Database, Network, Cloud } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';

// ─── Types ────────────────────────────────────────────────────────
interface Skill {
  name: string;
  percentage: number;
  icon: React.ReactNode;
  color: string;
}

interface SkillCategory {
  id: string;
  label: string;
  skills: Skill[];
}

// ─── Custom SVG Icons ─────────────────────────────────────────────
function FigmaIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 38 57" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M19 28.5C19 25.1863 21.6863 22.5 25 22.5C28.3137 22.5 31 25.1863 31 28.5C31 31.8137 28.3137 34.5 25 34.5C21.6863 34.5 19 31.8137 19 28.5Z" fill="#1ABCFE"/>
      <path d="M7 40.5C7 37.1863 9.68629 34.5 13 34.5H19V40.5C19 43.8137 16.3137 46.5 13 46.5C9.68629 46.5 7 43.8137 7 40.5Z" fill="#0ACF83"/>
      <path d="M19 10.5V22.5H25C28.3137 22.5 31 19.8137 31 16.5C31 13.1863 28.3137 10.5 25 10.5H19Z" fill="#FF7262"/>
      <path d="M7 16.5C7 19.8137 9.68629 22.5 13 22.5H19V10.5H13C9.68629 10.5 7 13.1863 7 16.5Z" fill="#F24E1E"/>
      <path d="M7 28.5C7 31.8137 9.68629 34.5 13 34.5H19V22.5H13C9.68629 22.5 7 25.1863 7 28.5Z" fill="#A259FF"/>
    </svg>
  );
}

function PhotoshopIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="48" height="48" rx="8" fill="#001E36"/>
      <text
        x="24"
        y="31"
        textAnchor="middle"
        fontFamily="'Segoe UI', 'Helvetica Neue', Arial, sans-serif"
        fontWeight="700"
        fontSize="22"
        fill="#31A8FF"
      >
        {'Ps'}
      </text>
    </svg>
  );
}

function IllustratorIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="48" height="48" rx="8" fill="#330000"/>
      <text
        x="24"
        y="31"
        textAnchor="middle"
        fontFamily="'Segoe UI', 'Helvetica Neue', Arial, sans-serif"
        fontWeight="700"
        fontSize="22"
        fill="#FF9A00"
      >
        {'Ai'}
      </text>
    </svg>
  );
}

function HTML5Icon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M8 4L11.2 40L24 44L36.8 40L40 4H8Z" fill="#E34F26"/>
      <path d="M24 7V41L34 38L36.6 7H24Z" fill="#EF652A"/>
      <path d="M24 20H16L15.5 15H24V10H10L10.1 11.2L11.4 25H24V20Z" fill="#EBEBEB"/>
      <path d="M24 32.6L23.97 32.65L18.4 31.15L18.05 27.2H13.05L13.75 34.95L23.97 37.8L24 37.75V32.6Z" fill="#EBEBEB"/>
      <path d="M23.99 20V25H30.15L29.57 31.12L23.99 32.63V37.78L34.22 34.95L34.3 34.15L35.45 21.2L35.57 20H23.99Z" fill="white"/>
      <path d="M23.99 10V15H36.05L36.15 13.9L36.37 11.2L36.47 10H23.99Z" fill="white"/>
    </svg>
  );
}

function CSS3Icon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M8 4L11.2 40L24 44L36.8 40L40 4H8Z" fill="#1572B6"/>
      <path d="M24 7V41L34 38L36.6 7H24Z" fill="#33A9DC"/>
      <path d="M24 19.6H18L17.6 15.2H24V11H13L13.1 12.1L14.1 23.8H24V19.6Z" fill="#EBEBEB"/>
      <path d="M24 31.6L23.98 31.65L19.2 30.35L18.9 27H14.7L15.3 33.9L23.98 36.3L24 36.25V31.6Z" fill="#EBEBEB"/>
      <path d="M23.99 19.6V23.8H29.3L28.8 30.35L23.99 31.65V36.3L32.7 33.9L32.77 33.2L33.72 22.7L33.82 21.6H23.99Z" fill="white"/>
      <path d="M23.99 11V15.2H34.2L34.29 14.1L34.49 12.1L34.59 11H23.99Z" fill="white"/>
    </svg>
  );
}

function JavaScriptIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="48" height="48" rx="4" fill="#F7DF1E"/>
      <path d="M31 36C31.84 37.44 32.92 38.48 34.88 38.48C36.52 38.48 37.56 37.64 37.56 36.48C37.56 35.08 36.48 34.56 34.68 33.76L33.68 33.32C30.88 32.12 29.04 30.64 29.04 27.48C29.04 24.56 31.28 22.32 34.72 22.32C37.2 22.32 39 23.2 40.28 25.44L37.24 27.36C36.56 26.16 35.84 25.68 34.72 25.68C33.56 25.68 32.84 26.4 32.84 27.36C32.84 28.56 33.56 29.08 35.24 29.84L36.24 30.28C39.52 31.68 41.36 33.12 41.36 36.36C41.36 39.84 38.6 41.76 34.96 41.76C31.4 41.76 29.12 40.04 27.96 37.84L31 36Z" fill="#000"/>
      <path d="M18.36 36.36C19.04 37.52 19.64 38.52 21.12 38.52C22.52 38.52 23.4 37.92 23.4 35.84V22.56H27.24V35.88C27.24 39.84 24.92 41.76 21.28 41.76C17.96 41.76 16.08 40.08 15.12 38.04L18.36 36.36Z" fill="#000"/>
    </svg>
  );
}

function GitIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M44.24 22.36L25.64 3.76C25.14 3.26 24.48 3 23.76 3C23.04 3 22.38 3.26 21.88 3.76L18 7.64L22.92 12.56C23.96 12.2 25.16 12.44 26 13.28C26.84 14.12 27.08 15.32 26.72 16.36L31.48 21.12C32.52 20.76 33.72 21 34.56 21.84C35.72 23 35.72 24.84 34.56 26C33.4 27.16 31.56 27.16 30.4 26C29.52 25.12 29.28 23.84 29.68 22.76L25.24 18.32V29.96C25.52 30.1 25.78 30.28 26 30.5C27.16 31.66 27.16 33.5 26 34.66C24.84 35.82 23 35.82 21.84 34.66C20.68 33.5 20.68 31.66 21.84 30.5C22.1 30.24 22.4 30.04 22.72 29.88V18.16C22.4 18 22.1 17.8 21.84 17.54C20.96 16.66 20.72 15.36 21.14 14.28L16.28 9.36L3.76 21.88C3.26 22.38 3 23.04 3 23.76C3 24.48 3.26 25.14 3.76 25.64L22.36 44.24C22.86 44.74 23.52 45 24.24 45C24.96 45 25.62 44.74 26.12 44.24L44.24 26.12C44.74 25.62 45 24.96 45 24.24C45 23.52 44.74 22.86 44.24 22.36Z" fill="#F05032"/>
    </svg>
  );
}

function GitHubIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path fillRule="evenodd" clipRule="evenodd" d="M24 4C12.954 4 4 12.954 4 24C4 32.836 9.748 40.336 17.74 43.06C18.74 43.24 19.1 42.62 19.1 42.08C19.1 41.6 19.08 40.02 19.08 38.34C14 39.26 12.56 37.18 12.12 36.1C11.86 35.54 10.78 33.8 9.84 33.32C9.06 32.94 7.94 31.92 9.82 31.9C11.58 31.88 12.84 33.52 13.22 34.1C15.24 37.48 18.44 36.52 19.16 35.98C19.28 34.52 19.84 33.52 20.46 32.96C15.6 32.4 10.52 30.52 10.52 22.72C10.52 20.48 11.32 18.64 12.68 17.2C12.54 16.64 11.82 14.56 12.82 11.82C12.82 11.82 14.54 11.28 19.08 13.84C20.76 13.36 22.54 13.12 24.32 13.12C26.1 13.12 27.88 13.36 29.56 13.84C34.1 11.26 35.82 11.82 35.82 11.82C36.82 14.56 36.1 16.64 35.96 17.2C37.32 18.64 38.12 20.46 38.12 22.72C38.12 30.54 33.02 32.4 28.16 32.96C28.94 33.64 29.62 34.94 29.62 37C29.62 39.96 29.6 42.34 29.6 43.08C29.6 43.62 29.96 44.26 30.96 44.06C38.94 41.34 44.64 33.82 44.64 24C44.64 12.954 35.686 4 24.64 4H24Z" fill="currentColor"/>
    </svg>
  );
}

// ─── Skill data ───────────────────────────────────────────────────
const skillCategories: SkillCategory[] = [
  {
    id: 'design',
    label: 'Design Tools',
    skills: [
      {
        name: 'Figma',
        percentage: 90,
        color: '#F24E1E',
        icon: <FigmaIcon className="h-8 w-8" />,
      },
      {
        name: 'Adobe Photoshop',
        percentage: 85,
        color: '#31A8FF',
        icon: <PhotoshopIcon className="h-8 w-8" />,
      },
      {
        name: 'Adobe Illustrator',
        percentage: 80,
        color: '#FF9A00',
        icon: <IllustratorIcon className="h-8 w-8" />,
      },
    ],
  },
  {
    id: 'development',
    label: 'Development Tools',
    skills: [
      {
        name: 'HTML5',
        percentage: 95,
        color: '#E34F26',
        icon: <HTML5Icon className="h-8 w-8" />,
      },
      {
        name: 'CSS3',
        percentage: 90,
        color: '#1572B6',
        icon: <CSS3Icon className="h-8 w-8" />,
      },
      {
        name: 'JavaScript',
        percentage: 85,
        color: '#F7DF1E',
        icon: <JavaScriptIcon className="h-8 w-8" />,
      },
      {
        name: 'Git',
        percentage: 80,
        color: '#F05032',
        icon: <GitIcon className="h-8 w-8" />,
      },
      {
        name: 'GitHub',
        percentage: 85,
        color: '#FF7A00',
        icon: <GitHubIcon className="h-8 w-8" />,
      },
    ],
  },
  {
    id: 'infrastructure',
    label: 'IT & Infrastructure',
    skills: [
      {
        name: 'Database Systems',
        percentage: 75,
        color: '#FF7A00',
        icon: <Database className="h-8 w-8 text-[#FF7A00]" />,
      },
      {
        name: 'Networking',
        percentage: 70,
        color: '#FF7A00',
        icon: <Network className="h-8 w-8 text-[#FF7A00]" />,
      },
      {
        name: 'Cloud Computing',
        percentage: 65,
        color: '#FF7A00',
        icon: <Cloud className="h-8 w-8 text-[#FF7A00]" />,
      },
    ],
  },
];

// ─── Proficiency label helper ─────────────────────────────────────
function getProficiencyLabel(percentage: number): string {
  if (percentage >= 90) return 'Expert';
  if (percentage >= 80) return 'Advanced';
  if (percentage >= 70) return 'Intermediate';
  return 'Beginner';
}

// ─── Animation variants ───────────────────────────────────────────
const containerVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.1 },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 40 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: 'easeOut' },
  },
};

// ─── Skill Card Component ─────────────────────────────────────────
function SkillCard({ skill, index }: { skill: Skill; index: number }) {
  const cardRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(cardRef, { once: true, margin: '-50px' });

  return (
    <motion.div
      ref={cardRef}
      variants={cardVariants}
      initial="hidden"
      animate={isInView ? 'visible' : 'hidden'}
      custom={index}
    >
      <Tooltip>
        <TooltipTrigger asChild>
          <motion.div
            className="glass-card rounded-2xl p-5 sm:p-6 group cursor-default relative overflow-hidden"
            whileHover={{
              scale: 1.03,
              boxShadow: `0 0 30px ${skill.color}25, 0 8px 32px rgba(0,0,0,0.12)`,
            }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
          >
            {/* Glow effect on hover */}
            <div
              className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
              style={{
                background: `radial-gradient(circle at 50% 50%, ${skill.color}12, transparent 70%)`,
              }}
            />

            <div className="relative z-10 flex items-start gap-4">
              {/* Icon */}
              <div
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3"
                style={{ backgroundColor: `${skill.color}15` }}
              >
                {skill.icon}
              </div>

              {/* Name + Progress */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-semibold text-foreground text-sm sm:text-base truncate pr-2">
                    {skill.name}
                  </h4>
                  <span
                    className="text-sm font-bold tabular-nums shrink-0"
                    style={{ color: skill.color }}
                  >
                    {skill.percentage}%
                  </span>
                </div>

                {/* Progress bar track */}
                <div className="h-2.5 w-full rounded-full bg-muted overflow-hidden">
                  <motion.div
                    className="h-full rounded-full"
                    style={{
                      background: `linear-gradient(90deg, ${skill.color}, ${skill.color}cc)`,
                    }}
                    initial={{ width: 0 }}
                    animate={isInView ? { width: `${skill.percentage}%` } : { width: 0 }}
                    transition={{ duration: 1.2, delay: 0.2 + index * 0.1, ease: 'easeOut' }}
                  />
                </div>
              </div>
            </div>
          </motion.div>
        </TooltipTrigger>
        <TooltipContent side="top" className="font-medium">
          <span style={{ color: skill.color }}>{getProficiencyLabel(skill.percentage)}</span>
          {' — '}
          {skill.percentage}% proficiency
        </TooltipContent>
      </Tooltip>
    </motion.div>
  );
}

// ─── Main Skills Section ──────────────────────────────────────────
export default function Skills() {
  const sectionRef = useRef<HTMLElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: '-100px' });

  return (
    <section
      id="skills"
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
            My <span className="text-[#FF7A00]">Skills</span>
          </h2>
          <div className="mx-auto h-1 w-20 rounded-full bg-[#FF7A00]" />
          <p className="mt-4 text-muted-foreground text-sm sm:text-base max-w-xl mx-auto">
            A curated set of skills honed through years of practice and real-world projects.
          </p>
        </motion.div>

        {/* Tabs */}
        <Tabs defaultValue="design" className="w-full">
          <div className="flex justify-center mb-8 sm:mb-10">
            <TabsList className="glass-card h-auto p-1.5 gap-1 flex-wrap justify-center">
              {skillCategories.map((cat) => (
                <TabsTrigger
                  key={cat.id}
                  value={cat.id}
                  className="px-4 py-2 text-sm sm:text-base data-[state=active]:bg-[#FF7A00] data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-[#FF7A00]/25 transition-all rounded-lg"
                >
                  {cat.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </div>

          {skillCategories.map((cat) => (
            <TabsContent key={cat.id} value={cat.id}>
              <motion.div
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5"
                variants={containerVariants}
                initial="hidden"
                animate="visible"
              >
                {cat.skills.map((skill, index) => (
                  <SkillCard key={skill.name} skill={skill} index={index} />
                ))}
              </motion.div>
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </section>
  );
}
