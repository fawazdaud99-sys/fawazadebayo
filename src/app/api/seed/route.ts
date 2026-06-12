import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import bcrypt from "bcryptjs";

export async function POST() {
  try {
    // Check if admin already exists
    const existingAdmin = await db.user.findUnique({
      where: { email: "fawazdaud99@gmail.com" },
    });

    if (existingAdmin) {
      return NextResponse.json({ message: "Admin user already exists" });
    }

    // Create admin user
    const hashedPassword = await bcrypt.hash("Fawaz@2024", 12);
    const admin = await db.user.create({
      data: {
        email: "fawazdaud99@gmail.com",
        name: "Dauda Fawaz Adebayo",
        password: hashedPassword,
        role: "admin",
      },
    });

    // Create sample projects across all categories
    const sampleProjects = [
      {
        title: "E-Commerce Platform",
        description: "A modern e-commerce platform built with Next.js and Stripe integration. Features include product catalog, shopping cart, user authentication, and payment processing with real-time order tracking.",
        technologies: "Next.js, TypeScript, Stripe, Tailwind CSS",
        category: "web",
        githubUrl: "https://github.com/fawaz",
        liveUrl: "https://example.com",
        coverImage: null,
        galleryImages: "[]",
        animationStyle: "fade",
        published: true,
        order: 1,
      },
      {
        title: "Task Management App",
        description: "A collaborative task management application with real-time updates, drag-and-drop interface, and team collaboration features. Supports Kanban boards and Gantt charts.",
        technologies: "React, Node.js, Socket.io, MongoDB",
        category: "web",
        githubUrl: "https://github.com/fawaz",
        liveUrl: "https://example.com",
        coverImage: null,
        galleryImages: "[]",
        animationStyle: "slide",
        published: true,
        order: 2,
      },
      {
        title: "Portfolio Website",
        description: "A premium personal portfolio website with admin dashboard, content management system, glassmorphism design, and smooth Framer Motion animations.",
        technologies: "Next.js, TypeScript, Framer Motion, Prisma",
        category: "web",
        githubUrl: "https://github.com/fawaz",
        liveUrl: "https://example.com",
        coverImage: null,
        galleryImages: "[]",
        animationStyle: "zoom",
        published: true,
        order: 3,
      },
      {
        title: "Weather Dashboard",
        description: "A beautiful weather dashboard that displays real-time weather data with interactive charts, 7-day forecasts, and location-based weather alerts.",
        technologies: "React, OpenWeather API, Chart.js, CSS",
        category: "web",
        githubUrl: "https://github.com/fawaz",
        liveUrl: "https://example.com",
        coverImage: null,
        galleryImages: "[]",
        animationStyle: "fade",
        published: true,
        order: 4,
      },
      {
        title: "Fitness Tracker App",
        description: "A mobile-first fitness tracking application with workout logging, progress charts, meal planning, and social features for accountability partners.",
        technologies: "React Native, Firebase, Redux, Charts",
        category: "mobile",
        githubUrl: "https://github.com/fawaz",
        liveUrl: "https://example.com",
        coverImage: null,
        galleryImages: "[]",
        animationStyle: "slide",
        published: true,
        order: 5,
      },
      {
        title: "Recipe Finder",
        description: "A cross-platform mobile app that helps users discover recipes based on available ingredients, dietary preferences, and cooking time constraints.",
        technologies: "Flutter, Dart, Spoonacular API, SQLite",
        category: "mobile",
        githubUrl: "https://github.com/fawaz",
        liveUrl: "https://example.com",
        coverImage: null,
        galleryImages: "[]",
        animationStyle: "fade",
        published: true,
        order: 6,
      },
      {
        title: "File Manager Pro",
        description: "A desktop file management application with advanced search, batch renaming, file preview, and cloud sync capabilities across multiple storage providers.",
        technologies: "Electron, React, Node.js, SQLite",
        category: "desktop",
        githubUrl: "https://github.com/fawaz",
        liveUrl: "https://example.com",
        coverImage: null,
        galleryImages: "[]",
        animationStyle: "fade",
        published: true,
        order: 7,
      },
      {
        title: "Code Snippet Manager",
        description: "A desktop application for organizing, searching, and sharing code snippets with syntax highlighting, tagging, and cloud backup functionality.",
        technologies: "Electron, TypeScript, Monaco Editor, IndexedDB",
        category: "desktop",
        githubUrl: "https://github.com/fawaz",
        liveUrl: "https://example.com",
        coverImage: null,
        galleryImages: "[]",
        animationStyle: "zoom",
        published: true,
        order: 8,
      },
    ];

    for (const project of sampleProjects) {
      await db.project.create({ data: project });
    }

    // Create sample designs across all categories
    const sampleDesigns = [
      {
        title: "Mobile App UI Design",
        description: "Modern mobile application interface design with clean aesthetics, intuitive navigation, and delightful micro-interactions for a fintech app.",
        category: "ui-ux",
        tags: '["mobile", "ui", "figma", "fintech"]',
        images: "[]",
        featured: true,
        published: true,
        order: 1,
      },
      {
        title: "Brand Identity Package",
        description: "Complete brand identity design including logo, color palette, typography system, and comprehensive brand guidelines document.",
        category: "branding",
        tags: '["branding", "logo", "identity", "guidelines"]',
        images: "[]",
        featured: true,
        published: true,
        order: 2,
      },
      {
        title: "Dashboard UI Kit",
        description: "Comprehensive dashboard UI kit with 50+ components, data visualization widgets, and responsive layouts for analytics platforms.",
        category: "ui-ux",
        tags: '["dashboard", "ui-kit", "figma", "analytics"]',
        images: "[]",
        featured: false,
        published: true,
        order: 3,
      },
      {
        title: "Restaurant Brand Design",
        description: "Full brand design for an upscale restaurant including menu design, signage, packaging, and social media templates.",
        category: "branding",
        tags: '["branding", "restaurant", "menu", "packaging"]',
        images: "[]",
        featured: false,
        published: true,
        order: 4,
      },
      {
        title: "Event Poster Series",
        description: "A series of vibrant event posters for a tech conference, featuring bold typography, abstract shapes, and dynamic compositions.",
        category: "graphic-design",
        tags: '["poster", "event", "typography", "conference"]',
        images: "[]",
        featured: true,
        published: true,
        order: 5,
      },
      {
        title: "Social Media Kit",
        description: "Custom social media design templates for Instagram, Twitter, and LinkedIn with consistent branding and engaging layouts.",
        category: "graphic-design",
        tags: '["social-media", "templates", "instagram", "marketing"]',
        images: "[]",
        featured: false,
        published: true,
        order: 6,
      },
      {
        title: "E-Commerce Redesign",
        description: "Complete UI/UX redesign of an e-commerce platform focusing on conversion optimization, streamlined checkout, and improved product discovery.",
        category: "ui-ux",
        tags: '["ecommerce", "redesign", "ui", "ux"]',
        images: "[]",
        featured: true,
        published: true,
        order: 7,
      },
      {
        title: "Tech Startup Branding",
        description: "Modern brand identity for a SaaS startup including logo variations, icon set, pitch deck design, and marketing collateral.",
        category: "branding",
        tags: '["startup", "saas", "logo", "pitch-deck"]',
        images: "[]",
        featured: true,
        published: true,
        order: 8,
      },
      {
        title: "Infographic Collection",
        description: "A collection of data-driven infographics covering technology trends, business statistics, and educational content with clean visual storytelling.",
        category: "graphic-design",
        tags: '["infographic", "data", "visualization", "education"]',
        images: "[]",
        featured: false,
        published: true,
        order: 9,
      },
    ];

    for (const design of sampleDesigns) {
      await db.design.create({ data: design });
    }

    return NextResponse.json({
      message: "Database seeded successfully",
      adminId: admin.id,
      projects: sampleProjects.length,
      designs: sampleDesigns.length,
    });
  } catch (error) {
    console.error("Seed error:", error);
    return NextResponse.json({ error: "Seed failed" }, { status: 500 });
  }
}
