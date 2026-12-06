import { loadEnvConfig } from "@next/env";

loadEnvConfig(process.cwd());
import { dbConnect } from "./connect";
import { getDefaultSiteSettings } from "./serialize";
import {
  CourseModel,
  HostingPlanModel,
  InquiryModel,
  PackageModel,
  PostModel,
  ProjectModel,
  RedirectModel,
  ServiceModel,
  SiteSettingsModel,
} from "@/models";

async function seed() {
  console.log("Connecting to MongoDB...");
  await dbConnect();

  const defaults = getDefaultSiteSettings();

  // 1. SiteSettings (Singleton)
  await SiteSettingsModel.findOneAndUpdate(
    { key: "global" },
    {
      $setOnInsert: {
        key: "global",
        brandName: defaults.brandName,
        tagline: defaults.tagline,
        logoUrl: defaults.logoUrl,
        faviconUrl: defaults.faviconUrl,
        founderName: defaults.founderName,
        founderTitle: defaults.founderTitle,
        founderBio: defaults.founderBio,
        founderAvatar: defaults.founderAvatar,
        resumeUrl: defaults.resumeUrl,
        heroBadge: defaults.heroBadge,
        heroTitle: defaults.heroTitle,
        heroHighlight: defaults.heroHighlight,
        heroSubtitle: defaults.heroSubtitle,
        heroPrimaryCtaLabel: defaults.heroPrimaryCtaLabel,
        heroPrimaryCtaHref: defaults.heroPrimaryCtaHref,
        heroSecondaryCtaLabel: defaults.heroSecondaryCtaLabel,
        heroSecondaryCtaHref: defaults.heroSecondaryCtaHref,
        heroImage: defaults.heroImage,
        stats: defaults.stats,
        email: defaults.email,
        phone: defaults.phone,
        whatsapp: defaults.whatsapp,
        address: defaults.address,
        workingHours: defaults.workingHours,
        socialLinks: defaults.socialLinks,
        navLinks: defaults.navLinks,
        footerLinks: defaults.footerLinks,
        footerCopyright: defaults.footerCopyright,
        geoSeo: defaults.geoSeo,
      },
    },
    { upsert: true, returnDocument: "after" }
  );

  // 2. Packages
  const packages = [
    {
      slug: "nextjs-startup-launchpad",
      category: "Custom Next.js",
      title: "Next.js Startup Launchpad",
      subtitle: "High-converting marketing site + CMS with 95+ Core Web Vitals",
      price: 1490,
      currency: "USD",
      billingCycle: "one-time" as const,
      deliveryDays: 14,
      features: [
        "Custom Next.js App Router + Tailwind Architecture",
        "MongoDB CMS Integration with Dynamic Metadata",
        "Complete JSON-LD Schema & Technical SEO Setup",
        "AI Search Readiness (llms.txt & Semantic HTML)",
        "Contact & Lead Capture Pipeline",
        "30 Days Post-Launch Engineering Support",
      ],
      isPopular: false,
      isPublished: true,
      sortOrder: 1,
      seo: {
        metaTitle: "Next.js Startup Launchpad Package | Towhid Digital",
        metaDescription:
          "Launch a 95+ Lighthouse Next.js website with MongoDB CMS, structured JSON-LD schema, and AI search optimization in 14 days.",
        focusKeyword: "Next.js startup website package",
        secondaryKeywords: ["Next.js agency package", "fast SEO website", "custom Next.js site"],
        canonicalUrl: "",
        ogImage: "",
        noIndex: false,
        tldrSummary:
          "The Next.js Startup Launchpad delivers a production Next.js App Router website with CMS, technical SEO, JSON-LD knowledge graph, and llms.txt in 14 days for $1,490.",
        faqs: [
          {
            question: "How long does the Next.js Startup Launchpad take to deliver?",
            answer:
              "Typical delivery is 14 calendar days from kickoff, including design alignment, CMS setup, technical SEO validation, and production deployment.",
          },
          {
            question: "Does this package include Technical SEO and AI search optimization?",
            answer:
              "Yes. Every build includes automated XML sitemaps, JSON-LD structured data, Open Graph images, and llms.txt endpoints for AI crawlers.",
          },
        ],
      },
    },
    {
      slug: "enterprise-agency-ecommerce",
      category: "E-Commerce",
      title: "Enterprise Full-Stack E-Commerce",
      subtitle: "Scalable storefront with custom checkout, inventory & SEO architecture",
      price: 3490,
      currency: "USD",
      billingCycle: "one-time" as const,
      deliveryDays: 28,
      features: [
        "Next.js SSR/ISR Product Catalog & Faceted Filtering",
        "Stripe / SSLCommerz / Multi-Currency Checkout",
        "Admin Inventory, Orders & Analytics Dashboard",
        "Product + Offer + Review Rich Snippets (JSON-LD)",
        "Sub-second Page Transitions & Image Optimization",
        "60 Days Priority SLA Support",
      ],
      isPopular: true,
      isPublished: true,
      sortOrder: 2,
      seo: {
        metaTitle: "Enterprise Full-Stack E-Commerce Package | Towhid Digital",
        metaDescription:
          "Custom Next.js + MongoDB e-commerce platform built for sub-second speed, rich product schema, and conversion growth.",
        focusKeyword: "Next.js e-commerce development package",
        secondaryKeywords: ["custom e-commerce agency", "headless storefront", "fast online store"],
        canonicalUrl: "",
        ogImage: "",
        noIndex: false,
        tldrSummary:
          "Our Enterprise Full-Stack E-Commerce package builds a custom Next.js storefront with integrated payments, admin dashboard, and Product JSON-LD schema in 28 days.",
        faqs: [
          {
            question: "Which payment gateways are supported?",
            answer:
              "We integrate Stripe, PayPal, and regional gateways such as SSLCommerz or Razorpay with webhook verification and idempotent order tracking.",
          },
          {
            question: "Can I migrate existing products from WooCommerce or Shopify?",
            answer:
              "Yes. We include automated product migration scripts and 301 redirect mapping so you retain 100% of your existing search rankings.",
          },
        ],
      },
    },
    {
      slug: "wordpress-business-pro",
      category: "WordPress",
      title: "WordPress Business Pro",
      subtitle: "Lightweight, hardened WordPress site tuned for speed & local SEO",
      price: 790,
      currency: "USD",
      billingCycle: "one-time" as const,
      deliveryDays: 10,
      features: [
        "Custom Lightweight Block Theme (No Bloat Builders)",
        "Security Hardening & Automated Offsite Backups",
        "LocalBusiness Schema & RankMath/Yoast Pro Setup",
        "Core Web Vitals Caching & WebP Image Pipeline",
        "Lead Forms & WhatsApp Instant Routing",
      ],
      isPopular: false,
      isPublished: true,
      sortOrder: 3,
      seo: {
        metaTitle: "WordPress Business Pro Development Package | Towhid Digital",
        metaDescription:
          "Fast, secure custom WordPress website engineered without bloated page builders for small businesses and service brands.",
        focusKeyword: "WordPress business website package",
        secondaryKeywords: ["fast WordPress development", "custom WordPress theme", "local SEO WordPress"],
        canonicalUrl: "",
        ogImage: "",
        noIndex: false,
        tldrSummary:
          "WordPress Business Pro delivers a bloat-free, security-hardened WordPress website with LocalBusiness schema and Core Web Vitals optimization in 10 days for $790.",
        faqs: [
          {
            question: "Why avoid heavy page builders?",
            answer:
              "Heavy page builders inject excessive DOM nodes and render-blocking scripts. A clean block theme achieves 95+ Lighthouse scores and lower hosting costs.",
          },
        ],
      },
    },
    {
      slug: "saas-mvp-architecture",
      category: "SaaS MVP",
      title: "SaaS MVP Engineering Sprint",
      subtitle: "Production multi-tenant SaaS with Auth, Billing & APIs",
      price: 5490,
      currency: "USD",
      billingCycle: "project" as const,
      deliveryDays: 35,
      features: [
        "Next.js + TypeScript + MongoDB Multi-Tenant Architecture",
        "Firebase / OAuth + HttpOnly JWT RBAC Auth",
        "Subscription Billing & Usage Metering",
        "Customer Portal + Admin Telemetry Dashboard",
        "End-to-End Zod Validation & OWASP Security Audit",
      ],
      isPopular: false,
      isPublished: true,
      sortOrder: 4,
      seo: {
        metaTitle: "SaaS MVP Engineering Package | Towhid Digital",
        metaDescription:
          "Go from concept to revenue-ready SaaS MVP in 35 days with strict TypeScript, RBAC auth, billing, and scalable MongoDB modeling.",
        focusKeyword: "SaaS MVP development agency",
        secondaryKeywords: ["Next.js SaaS boilerplate", "build SaaS MVP", "MongoDB SaaS architecture"],
        canonicalUrl: "",
        ogImage: "",
        noIndex: false,
        tldrSummary:
          "Our SaaS MVP Engineering Sprint ships a secure, multi-tenant Next.js and MongoDB application with authentication, subscriptions, and admin controls in 35 days.",
        faqs: [
          {
            question: "Do I own 100% of the source code and IP?",
            answer:
              "Yes. Upon final milestone completion, 100% of the Git repository, documentation, and deployment pipelines belong exclusively to your organization.",
          },
        ],
      },
    },
  ];

  for (const pkg of packages) {
    await PackageModel.findOneAndUpdate(
      { slug: pkg.slug },
      { $setOnInsert: pkg },
      { upsert: true }
    );
  }

  // 3. Hosting Plans
  const hostingPlans = [
    {
      slug: "nvme-starter-cloud",
      name: "NVMe Starter Cloud",
      tagline: "Ideal for personal portfolios, landing pages & early startups",
      tier: "Starter",
      specs: {
        cpu: "2 vCPU AMD EPYC",
        ram: "4 GB DDR5 RAM",
        disk: "60 GB Gen4 NVMe SSD",
        bandwidth: "4 TB Premium Transfer",
        sitesAllowed: "Up to 3 Websites",
        ssl: "Free Wildcard SSL",
        backups: "Daily Automated (7-Day)",
      },
      priceYearly: 99,
      currency: "USD",
      features: [
        "LiteSpeed / Edge HTTP/3 Caching",
        "Free Zero-Downtime Site Migration",
        "24/7 Uptime Monitoring & Malware Shield",
        "Staging Environment Included",
      ],
      isPopular: false,
      isPublished: true,
      sortOrder: 1,
      seo: {
        metaTitle: "NVMe Starter Cloud Hosting ($99/yr) | Towhid Digital",
        metaDescription:
          "Managed 2 vCPU, 4GB RAM, 60GB NVMe cloud hosting with free Wildcard SSL, HTTP/3, and daily automated backups.",
        focusKeyword: "managed NVMe cloud hosting",
        secondaryKeywords: ["fast startup hosting", "WordPress NVMe hosting"],
        canonicalUrl: "",
        ogImage: "",
        noIndex: false,
        tldrSummary:
          "NVMe Starter Cloud provides 2 vCPU, 4 GB RAM, and 60 GB NVMe storage for up to 3 sites with daily backups and SSL at $99/year.",
        faqs: [
          {
            question: "Is free website migration included?",
            answer:
              "Yes, our engineers handle zero-downtime migration from your previous host including DNS cutover and SSL verification.",
          },
        ],
      },
    },
    {
      slug: "nvme-business-pro",
      name: "NVMe Business Pro",
      tagline: "Dedicated resources for high-traffic agencies & e-commerce stores",
      tier: "Business",
      specs: {
        cpu: "4 vCPU AMD EPYC",
        ram: "8 GB DDR5 RAM",
        disk: "160 GB Gen4 NVMe SSD",
        bandwidth: "10 TB Premium Transfer",
        sitesAllowed: "Up to 15 Websites",
        ssl: "Free Wildcard SSL + WAF",
        backups: "Daily Automated (30-Day)",
      },
      priceYearly: 199,
      currency: "USD",
      features: [
        "Dedicated Redis Object Cache",
        "Cloudflare Enterprise Edge WAF Integration",
        "Priority Incident Response (<15 min)",
        "Node.js, Next.js & WordPress Ready",
      ],
      isPopular: true,
      isPublished: true,
      sortOrder: 2,
      seo: {
        metaTitle: "NVMe Business Pro Hosting ($199/yr) | Towhid Digital",
        metaDescription:
          "Scale agencies and WooCommerce/Next.js apps with 4 vCPU, 8GB RAM, Redis caching, WAF protection, and 30-day backups.",
        focusKeyword: "business cloud hosting NVMe",
        secondaryKeywords: ["Next.js managed hosting", "high traffic e-commerce hosting"],
        canonicalUrl: "",
        ogImage: "",
        noIndex: false,
        tldrSummary:
          "NVMe Business Pro delivers 4 vCPU, 8 GB RAM, 160 GB NVMe storage, Redis caching, and WAF protection for up to 15 sites at $199/year.",
        faqs: [
          {
            question: "Can this plan host both Next.js and WordPress?",
            answer:
              "Yes, isolated Node.js containers and PHP-FPM workers are both supported with automated reverse-proxy SSL termination.",
          },
        ],
      },
    },
    {
      slug: "enterprise-dedicated-cluster",
      name: "Enterprise Managed Cluster",
      tagline: "High-availability infrastructure for mission-critical SaaS & platforms",
      tier: "Enterprise",
      specs: {
        cpu: "8 vCPU Dedicated",
        ram: "16 GB DDR5 RAM",
        disk: "320 GB RAID-10 NVMe",
        bandwidth: "Unmetered Fair-Use",
        sitesAllowed: "Unlimited Applications",
        ssl: "Custom EV/Wildcard + DDoS",
        backups: "Hourly Snapshots (30-Day)",
      },
      priceYearly: 449,
      currency: "USD",
      features: [
        "Managed MongoDB / PostgreSQL Tuning",
        "Automated CI/CD Zero-Downtime Rollouts",
        "99.99% Uptime SLA Guarantee",
        "Dedicated DevOps Slack Channel",
      ],
      isPopular: false,
      isPublished: true,
      sortOrder: 3,
      seo: {
        metaTitle: "Enterprise Managed Cloud Cluster ($449/yr) | Towhid Digital",
        metaDescription:
          "Dedicated 8 vCPU, 16GB RAM, RAID-10 NVMe managed cluster with hourly snapshots and 99.99% SLA for enterprise apps.",
        focusKeyword: "enterprise managed hosting",
        secondaryKeywords: ["dedicated Next.js hosting", "managed SaaS cluster"],
        canonicalUrl: "",
        ogImage: "",
        noIndex: false,
        tldrSummary:
          "Enterprise Managed Cluster offers 8 dedicated vCPUs, 16 GB RAM, 320 GB RAID-10 NVMe, hourly snapshots, and a 99.99% uptime SLA at $449/year.",
        faqs: [
          {
            question: "What happens during traffic spikes?",
            answer:
              "Dedicated CPU/RAM headroom paired with edge CDN caching handles 10x traffic bursts without noisy-neighbor throttling.",
          },
        ],
      },
    },
  ];

  for (const plan of hostingPlans) {
    await HostingPlanModel.findOneAndUpdate(
      { slug: plan.slug },
      { $setOnInsert: plan },
      { upsert: true }
    );
  }

  // 4. Services
  const services = [
    {
      slug: "technical-seo-geo-audit",
      title: "Enterprise Technical SEO & GEO Optimization",
      tagline: "Rank on Google Search AND get cited by ChatGPT, Perplexity & AI Overviews",
      icon: "SearchCheck",
      price: 890,
      currency: "USD",
      summary:
        "Comprehensive technical SEO and Generative Engine Optimization (GEO) overhaul covering Core Web Vitals, interconnected JSON-LD knowledge graphs, llms.txt architecture, and entity authority.",
      deliverables: [
        "Full Crawl & Core Web Vitals Bottleneck Remediation",
        "Interconnected JSON-LD Knowledge Graph (@id Linked Entities)",
        "AI Discovery Suite (llms.txt, llms-full.txt, AI Crawler Directives)",
        "Answer-First TL;DR & FAQ Schema Architecture",
        "301 Redirect Audit & Orphan Page Elimination",
      ],
      processSteps: [
        { title: "Crawl & Entity Audit", description: "Audit indexability, schema gaps, and AI citation readiness." },
        { title: "Knowledge Graph Implementation", description: "Deploy linked JSON-LD and semantic HTML landmarks." },
        { title: "Verification & Monitoring", description: "Validate in Rich Results Test, GSC, and AI answer engines." },
      ],
      isFeatured: true,
      isPublished: true,
      sortOrder: 1,
      seo: {
        metaTitle: "Enterprise Technical SEO & GEO Services | Towhid Digital",
        metaDescription:
          "Future-proof organic visibility across Google and AI answer engines with JSON-LD knowledge graphs, llms.txt, and Core Web Vitals engineering.",
        focusKeyword: "technical SEO and GEO service",
        secondaryKeywords: ["generative engine optimization", "llms.txt implementation", "JSON-LD agency"],
        canonicalUrl: "",
        ogImage: "",
        noIndex: false,
        tldrSummary:
          "Our Enterprise Technical SEO & GEO service upgrades your architecture for both search engines and AI answer engines using JSON-LD knowledge graphs, llms.txt, and 95+ Core Web Vitals.",
        faqs: [
          {
            question: "What is GEO (Generative Engine Optimization)?",
            answer:
              "GEO structures your content, entity schemas, TL;DR summaries, and llms.txt endpoints so AI systems like ChatGPT, Perplexity, Claude, and Google AI Overviews accurately extract and cite your brand.",
          },
        ],
      },
    },
    {
      slug: "nextjs-performance-engineering",
      title: "Full-Stack Next.js & MongoDB Engineering",
      tagline: "Custom web applications engineered for sub-second TTFB and scale",
      icon: "Code2",
      price: 1800,
      currency: "USD",
      summary:
        "End-to-end architecture and development of scalable Next.js App Router applications backed by tuned MongoDB schemas, strict TypeScript, and zero-trust authentication.",
      deliverables: [
        "Strict TypeScript App Router Codebase",
        "MongoDB Compound Indexes & Projection Tuning",
        "Firebase + HttpOnly JWT RBAC Security Layer",
        "On-Demand ISR & Cache Tag Revalidation",
      ],
      processSteps: [
        { title: "Data & Domain Modeling", description: "Design zero-N+1 MongoDB schemas and Zod contracts." },
        { title: "Iterative Engineering", description: "Build modular Server Components and hardened API routes." },
        { title: "Load & Lighthouse Audit", description: "Verify 95+ Core Web Vitals and OWASP compliance." },
      ],
      isFeatured: true,
      isPublished: true,
      sortOrder: 2,
      seo: {
        metaTitle: "Full-Stack Next.js & MongoDB Engineering | Towhid Digital",
        metaDescription:
          "Hire principal Next.js and MongoDB architects to build fast, secure, SEO-first web applications and internal platforms.",
        focusKeyword: "Next.js MongoDB development service",
        secondaryKeywords: ["custom Next.js engineer", "MongoDB architect"],
        canonicalUrl: "",
        ogImage: "",
        noIndex: false,
        tldrSummary:
          "We engineer production Next.js App Router and MongoDB platforms with strict TypeScript, zero-trust auth, and sub-second caching starting at $1,800.",
        faqs: [
          {
            question: "Can you optimize an existing slow Next.js or React app?",
            answer:
              "Yes. We audit bundle size, client-side waterfalls, unindexed database queries, and caching headers to restore 95+ Lighthouse scores.",
          },
        ],
      },
    },
    {
      slug: "ui-ux-conversion-redesign",
      title: "Conversion-Focused UI/UX Redesign",
      tagline: "Modern, accessible interfaces engineered to turn visitors into qualified leads",
      icon: "Palette",
      price: 950,
      currency: "USD",
      summary:
        "Research-backed design systems in Tailwind CSS with accessible WCAG AA contrast, dark/light polish, and friction-free quote and checkout flows.",
      deliverables: [
        "Component Design System & Responsive Breakpoints",
        "WCAG AA Accessibility & Semantic Landmarks",
        "Interactive Prototypes & Micro-Interactions",
        "CRO Audit of Hero, Pricing & Lead Funnels",
      ],
      processSteps: [
        { title: "UX Friction Audit", description: "Identify drop-off points in navigation and forms." },
        { title: "Design System Craft", description: "Create clean typography, spacing, and reusable UI primitives." },
        { title: "Implementation Handoff", description: "Ship pixel-accurate Tailwind components." },
      ],
      isFeatured: true,
      isPublished: true,
      sortOrder: 3,
      seo: {
        metaTitle: "Conversion-Focused UI/UX Redesign Service | Towhid Digital",
        metaDescription:
          "Upgrade outdated websites into high-trust, accessible Tailwind CSS experiences built to boost demo bookings and checkout conversion.",
        focusKeyword: "conversion UI UX redesign",
        secondaryKeywords: ["SaaS UI design", "agency website redesign"],
        canonicalUrl: "",
        ogImage: "",
        noIndex: false,
        tldrSummary:
          "Our UI/UX Redesign service transforms cluttered sites into accessible, mobile-first conversion engines starting at $950.",
        faqs: [
          {
            question: "Do you deliver code or only Figma files?",
            answer:
              "We deliver production-ready responsive React/Tailwind code alongside clean component documentation.",
          },
        ],
      },
    },
  ];

  for (const service of services) {
    await ServiceModel.findOneAndUpdate(
      { slug: service.slug },
      { $setOnInsert: service },
      { upsert: true }
    );
  }

  // 5. Projects
  const projects = [
    {
      slug: "fintech-analytics-saas-platform",
      title: "FinPulse Real-Time Treasury SaaS",
      category: "SaaS",
      clientName: "FinPulse Global",
      liveUrl: "https://example.com/finpulse",
      repoUrl: "",
      thumbnail: "",
      gallery: [],
      summary:
        "Multi-tenant B2B treasury analytics dashboard built with Next.js App Router, MongoDB aggregation pipelines, and zero-trust RBAC.",
      challenge:
        "The client's legacy SPA suffered 4.8s LCP load times, unindexed reporting queries, and zero organic search visibility for enterprise buyers.",
      solution:
        "Re-architected onto Next.js SSR/ISR with compound-indexed MongoDB time-series collections, HttpOnly JWT sessions, and semantic marketing pages.",
      impactMetrics: ["99/100 Lighthouse Performance", "3.4x Organic Demo Bookings", "68% Faster API p95 Latency"],
      techStack: ["Next.js", "TypeScript", "MongoDB", "Tailwind CSS", "Firebase Auth", "Stripe"],
      isFeatured: true,
      isPublished: true,
      sortOrder: 1,
      seo: {
        metaTitle: "FinPulse Treasury SaaS Case Study | Towhid Digital",
        metaDescription:
          "How Towhid Digital rebuilt FinPulse on Next.js and MongoDB to achieve 99/100 Lighthouse performance and 3.4x organic demos.",
        focusKeyword: "FinPulse SaaS case study",
        secondaryKeywords: ["fintech Next.js platform", "MongoDB analytics SaaS"],
        canonicalUrl: "",
        ogImage: "",
        noIndex: false,
        tldrSummary:
          "Towhid Digital re-architected FinPulse onto Next.js App Router and MongoDB, achieving 99/100 Lighthouse performance, 68% lower API latency, and 3.4x organic demo bookings.",
        faqs: [
          {
            question: "How was the 68% API latency improvement achieved?",
            answer:
              "By replacing N+1 client fetches with compound-indexed MongoDB aggregations, strict field projections, and edge-cached read endpoints.",
          },
        ],
      },
    },
    {
      slug: "luxe-artisan-headless-ecommerce",
      title: "LuxeArtisan Headless Commerce Store",
      category: "E-Commerce",
      clientName: "LuxeArtisan Collective",
      liveUrl: "https://example.com/luxeartisan",
      repoUrl: "",
      thumbnail: "",
      gallery: [],
      summary:
        "Global headless e-commerce platform supporting multi-currency checkout, sub-second product filtering, and automated Product JSON-LD.",
      challenge:
        "High cart abandonment on mobile devices due to sluggish 6-second checkout transitions and duplicate metadata across product variants.",
      solution:
        "Built an ISR-powered Next.js catalog with AVIF/WebP image optimization, canonical variant routing, and instant Stripe checkout.",
      impactMetrics: ["+42% Mobile Conversion Rate", "0.7s First Contentful Paint", "100% Rich Snippet Coverage"],
      techStack: ["Next.js", "TypeScript", "MongoDB", "Stripe", "Tailwind CSS", "Cloudflare"],
      isFeatured: true,
      isPublished: true,
      sortOrder: 2,
      seo: {
        metaTitle: "LuxeArtisan Headless E-Commerce Case Study | Towhid Digital",
        metaDescription:
          "Headless Next.js storefront engineered for 0.7s FCP, canonical SEO hygiene, and +42% mobile checkout conversion.",
        focusKeyword: "headless Next.js e-commerce case study",
        secondaryKeywords: ["Stripe Next.js store", "e-commerce Core Web Vitals"],
        canonicalUrl: "",
        ogImage: "",
        noIndex: false,
        tldrSummary:
          "LuxeArtisan's headless Next.js rebuild cut First Contentful Paint to 0.7s, achieved 100% Product JSON-LD rich snippets, and lifted mobile conversion by 42%.",
        faqs: [],
      },
    },
    {
      slug: "medcore-clinic-geo-portal",
      title: "MedCore Clinic Network & Booking Portal",
      category: "Web App",
      clientName: "MedCore Health Group",
      liveUrl: "https://example.com/medcore",
      repoUrl: "",
      thumbnail: "",
      gallery: [],
      summary:
        "HIPAA-conscious patient appointment portal and multi-location local SEO/GEO hub ranking #1 across 12 metropolitan service areas.",
      challenge:
        "Patients struggled to locate specialist availability and AI search engines failed to surface clinic hours or insurance coverage.",
      solution:
        "Implemented dynamic location schemas, answer-first physician bios, and instant slot booking backed by MongoDB.",
      impactMetrics: ["+215% Local Organic Traffic", "12 Cities Top-3 Pack", "97/100 Accessibility Score"],
      techStack: ["Next.js", "MongoDB", "Zod", "Tailwind CSS", "JSON-LD"],
      isFeatured: true,
      isPublished: true,
      sortOrder: 3,
      seo: {
        metaTitle: "MedCore Clinic Booking & Local GEO Case Study | Towhid Digital",
        metaDescription:
          "Multi-location healthcare portal engineered with LocalBusiness JSON-LD and accessible booking flows for +215% organic traffic.",
        focusKeyword: "healthcare local SEO Next.js case study",
        secondaryKeywords: ["clinic booking portal", "medical GEO optimization"],
        canonicalUrl: "",
        ogImage: "",
        noIndex: false,
        tldrSummary:
          "MedCore Health Group gained +215% local organic traffic and Top-3 rankings in 12 cities after deploying our accessible Next.js portal and LocalBusiness JSON-LD graph.",
        faqs: [],
      },
    },
  ];

  for (const project of projects) {
    await ProjectModel.findOneAndUpdate(
      { slug: project.slug },
      { $setOnInsert: project },
      { upsert: true }
    );
  }

  // 6. Blog Posts
  const posts = [
    {
      slug: "generative-engine-optimization-nextjs-guide",
      title: "The Complete Guide to Generative Engine Optimization (GEO) for Next.js Apps",
      excerpt:
        "How to structure JSON-LD knowledge graphs, llms.txt, and answer-first TL;DR blocks so Google AI Overviews, ChatGPT, and Perplexity cite your brand.",
      content: `## Why Traditional SEO Alone Is No Longer Enough

Search behavior has shifted from ten blue links to synthesized AI answers. Platforms like ChatGPT Search, Perplexity, Claude, and Google AI Overviews retrieve pages that provide **clear entity definitions**, **verifiable structured data**, and **concise, quotable takeaways**.

## 1. Serve Full HTML Immediately with Server Components

AI crawlers and search bots prioritize fast, server-rendered HTML over client-side hydration waterfalls. Using Next.js App Router Server Components ensures your primary copy, headings, tables, and JSON-LD arrive in the initial document response.

## 2. Ship Both \`/llms.txt\` and \`/llms-full.txt\`

An \`llms.txt\` file gives LLM agents a clean, token-efficient Markdown map of your agency's services, pricing, flagship projects, and authoritative guides without HTML navigation noise.

## 3. Connect Your JSON-LD Knowledge Graph with \`@id\`

Instead of emitting disconnected schema snippets, link your \`Organization\`, \`Person\` (founder), \`WebSite\`, \`Service\`, and \`BlogPosting\` entities using stable \`@id\` URIs. This establishes unambiguous E-E-A-T authority.

## 4. Embed Answer-First TL;DR Boxes & Semantic FAQs

Start every service, package, and technical guide with a 2–3 sentence **Executive Summary** answering the core question directly, backed by native \`<details>/<summary>\` FAQ accordions and matching \`FAQPage\` JSON-LD.`,
      coverImage: "",
      category: "SEO & GEO",
      tags: ["GEO", "Technical SEO", "Next.js", "JSON-LD", "llms.txt"],
      authorName: "Towhidul Islam",
      authorRole: "Principal Full-Stack Engineer & Technical SEO Architect",
      readingTimeMinutes: 6,
      views: 1420,
      isPublished: true,
      publishedAt: new Date("2026-11-18T09:00:00Z"),
      seo: {
        metaTitle: "Generative Engine Optimization (GEO) Guide for Next.js",
        metaDescription:
          "Learn how to implement llms.txt, @id-linked JSON-LD knowledge graphs, and answer-first HTML in Next.js to win AI search citations.",
        focusKeyword: "Generative Engine Optimization Next.js",
        secondaryKeywords: ["GEO guide", "llms.txt Next.js", "AI search SEO"],
        canonicalUrl: "",
        ogImage: "",
        noIndex: false,
        tldrSummary:
          "Generative Engine Optimization (GEO) in Next.js requires server-rendered HTML, @id-linked JSON-LD knowledge graphs, clean /llms.txt endpoints, and answer-first TL;DR summaries for reliable AI citations.",
        faqs: [
          {
            question: "Does llms.txt replace sitemap.xml or robots.txt?",
            answer:
              "No. robots.txt controls crawl permissions and sitemap.xml lists indexable URLs for search bots, while llms.txt provides a curated Markdown summary tailored for LLM inference context windows.",
          },
          {
            question: "Should AI bots like OAI-SearchBot and PerplexityBot be allowed in robots.txt?",
            answer:
              "If your goal is brand visibility and referral traffic from AI answer engines, explicitly allowing OAI-SearchBot, ChatGPT-User, PerplexityBot, and ClaudeBot ensures your authoritative pages can be indexed and cited.",
          },
        ],
      },
    },
    {
      slug: "mongodb-indexing-patterns-serverless-nextjs",
      title: "MongoDB Indexing & Connection Pooling Patterns for Serverless Next.js",
      excerpt:
        "Eliminate cold-start connection storms, N+1 queries, and collection scans in production Mongoose applications.",
      content: `## Stopping Serverless Connection Exhaustion

In serverless environments, creating a new \`mongoose.connect()\` on every route invocation quickly exhausts Atlas connection limits. Caching the connection promise on \`globalThis\` with tuned \`maxPoolSize\` and \`serverSelectionTimeoutMS\` keeps latency predictable.

## Designing Compound Indexes Around Real Queries

Follow the Equality-Sort-Range (ESR) rule. When your public catalog queries \`{ isPublished: 1, category: 1 }\` sorted by \`sortOrder: 1\`, a matching compound index \`{ isPublished: 1, category: 1, sortOrder: 1 }\` enables an index-only sort without in-memory sorting.

## Always Pair \`.lean()\` with \`.select()\`

Hydrating full Mongoose documents on read-only Server Components wastes CPU and memory. Using \`.select()\` to project only needed columns plus \`.lean()\` returns lightweight plain JavaScript objects directly.`,
      coverImage: "",
      category: "Database Architecture",
      tags: ["MongoDB", "Mongoose", "Performance", "Next.js"],
      authorName: "Towhidul Islam",
      authorRole: "Principal Full-Stack Engineer & Technical SEO Architect",
      readingTimeMinutes: 5,
      views: 980,
      isPublished: true,
      publishedAt: new Date("2026-11-26T10:30:00Z"),
      seo: {
        metaTitle: "MongoDB Indexing & Pooling for Serverless Next.js",
        metaDescription:
          "Production patterns for Mongoose connection caching, ESR compound indexes, .lean() projections, and zero N+1 queries in Next.js.",
        focusKeyword: "MongoDB Next.js connection pooling",
        secondaryKeywords: ["Mongoose lean select", "MongoDB compound indexes"],
        canonicalUrl: "",
        ogImage: "",
        noIndex: false,
        tldrSummary:
          "Production Next.js apps avoid MongoDB bottlenecks by caching a global Mongoose connection singleton, applying ESR compound indexes, and combining .lean() with strict .select() projections.",
        faqs: [
          {
            question: "Why use .lean() on Mongoose read queries?",
            answer:
              ".lean() skips Mongoose document hydration, getters, and change-tracking overhead, typically making read queries 3x–5x faster and directly serializable.",
          },
        ],
      },
    },
  ];

  for (const post of posts) {
    await PostModel.findOneAndUpdate(
      { slug: post.slug },
      { $setOnInsert: post },
      { upsert: true }
    );
  }

  // 7. Courses (Learning Center)
  const courses = [
    {
      slug: "nextjs-seo-geo-masterclass",
      title: "Enterprise Technical SEO & GEO with Next.js 16",
      type: "course" as const,
      level: "Intermediate" as const,
      duration: "6.5 Hours",
      thumbnail: "",
      summary:
        "Step-by-step engineering course on building 95+ Core Web Vitals Next.js applications with automated JSON-LD, dynamic OG images, and llms.txt.",
      price: 79,
      currency: "USD",
      isFree: false,
      enrollUrl: "/contact?inquiry=course&ref=nextjs-seo-geo-masterclass",
      modules: [
        {
          title: "Module 1: Server Rendering & Core Web Vitals",
          duration: "1h 45m",
          lessons: ["Eliminating Client Waterfalls", "Image & Font Optimization", "Caching with Tags"],
        },
        {
          title: "Module 2: Interconnected JSON-LD & AI Discovery",
          duration: "2h 30m",
          lessons: ["Building @id Knowledge Graphs", "Dynamic Sitemaps & RSS", "Designing llms.txt & llms-full.txt"],
        },
      ],
      isPublished: true,
      sortOrder: 1,
      seo: {
        metaTitle: "Enterprise SEO & GEO with Next.js Course | Towhid Digital",
        metaDescription:
          "Master Next.js 16 performance, JSON-LD knowledge graphs, and AI search optimization in this 6.5-hour engineering course.",
        focusKeyword: "Next.js SEO GEO course",
        secondaryKeywords: ["technical SEO course", "Next.js 16 masterclass"],
        canonicalUrl: "",
        ogImage: "",
        noIndex: false,
        tldrSummary:
          "This 6.5-hour course teaches engineers how to build Next.js 16 platforms with 95+ Core Web Vitals, linked JSON-LD schemas, and llms.txt AI discovery endpoints.",
        faqs: [],
      },
    },
    {
      slug: "mongodb-schema-design-crash-course",
      title: "MongoDB Schema Design & Indexing Crash Course",
      type: "tutorial" as const,
      level: "Beginner" as const,
      duration: "90 Minutes",
      thumbnail: "",
      summary:
        "Free hands-on tutorial covering embedding vs. referencing, ESR compound indexes, and lean projections for TypeScript backends.",
      price: 0,
      currency: "USD",
      isFree: true,
      enrollUrl: "/contact?inquiry=course&ref=mongodb-schema-design-crash-course",
      modules: [
        {
          title: "Lesson 1: Document Modeling & ESR Indexes",
          duration: "45m",
          lessons: ["Subdocuments vs References", "Compound Index Ordering", "Explain Plans"],
        },
        {
          title: "Lesson 2: Serverless Pooling & Security",
          duration: "45m",
          lessons: ["Cached Connections", "NoSQL Injection Prevention", "Projection Discipline"],
        },
      ],
      isPublished: true,
      sortOrder: 2,
      seo: {
        metaTitle: "Free MongoDB Schema Design Crash Course | Towhid Digital",
        metaDescription:
          "Free 90-minute tutorial on MongoDB document modeling, compound indexing, and TypeScript query optimization.",
        focusKeyword: "free MongoDB schema tutorial",
        secondaryKeywords: ["MongoDB indexing tutorial", "Mongoose TypeScript guide"],
        canonicalUrl: "",
        ogImage: "",
        noIndex: false,
        tldrSummary:
          "A free 90-minute tutorial teaching MongoDB document modeling, ESR compound indexing, and secure Mongoose query patterns for TypeScript apps.",
        faqs: [],
      },
    },
    {
      slug: "live-fullstack-architecture-bootcamp",
      title: "Live Full-Stack Agency Architecture Workshop",
      type: "live" as const,
      level: "Advanced" as const,
      duration: "4 Weeks (Live)",
      thumbnail: "",
      summary:
        "Cohort-based live engineering workshop where you build and deploy a complete CMS-driven agency platform with Firebase + JWT RBAC.",
      price: 249,
      currency: "USD",
      isFree: false,
      enrollUrl: "/contact?inquiry=course&ref=live-fullstack-architecture-bootcamp",
      modules: [
        {
          title: "Weeks 1–2: Architecture, Auth & MongoDB",
          duration: "2 Weeks",
          lessons: ["Domain Modeling", "Hybrid Firebase + JWT RBAC", "Zod API Pipelines"],
        },
        {
          title: "Weeks 3–4: SEO/GEO & Production Launch",
          duration: "2 Weeks",
          lessons: ["JSON-LD Graphs", "Admin CMS Builders", "OWASP & Lighthouse Audits"],
        },
      ],
      isPublished: true,
      sortOrder: 3,
      seo: {
        metaTitle: "Live Full-Stack Architecture Workshop | Towhid Digital",
        metaDescription:
          "4-week live workshop building production Next.js, MongoDB, Firebase + JWT, and enterprise SEO/GEO systems.",
        focusKeyword: "live full-stack Next.js workshop",
        secondaryKeywords: ["agency architecture bootcamp", "Next.js live cohort"],
        canonicalUrl: "",
        ogImage: "",
        noIndex: false,
        tldrSummary:
          "A 4-week live engineering workshop teaching developers to ship CMS-driven Next.js + MongoDB platforms with hybrid Firebase/JWT auth and enterprise SEO.",
        faqs: [],
      },
    },
  ];

  for (const course of courses) {
    await CourseModel.findOneAndUpdate(
      { slug: course.slug },
      { $setOnInsert: course },
      { upsert: true }
    );
  }

  // 8. Sample Redirects
  const redirects = [
    { fromPath: "/blog", toPath: "/posts", statusCode: 301 as const, isActive: true },
    { fromPath: "/work", toPath: "/portfolio", statusCode: 301 as const, isActive: true },
    { fromPath: "/hosting", toPath: "/hosting-plans", statusCode: 301 as const, isActive: true },
  ];

  for (const r of redirects) {
    await RedirectModel.findOneAndUpdate(
      { fromPath: r.fromPath },
      { $setOnInsert: r },
      { upsert: true }
    );
  }

  // 9. Sample Inquiry (only if collection is empty)
  const inquiryCount = await InquiryModel.countDocuments();
  if (inquiryCount === 0) {
    await InquiryModel.create({
      type: "package",
      referenceId: "nextjs-startup-launchpad",
      referenceTitle: "Next.js Startup Launchpad",
      name: "Sarah Jenkins",
      email: "sarah@northstarlabs.example",
      phone: "+1 415-555-0192",
      company: "Northstar Labs",
      budget: "$1,500 - $3,000",
      message:
        "Looking to migrate our marketing site to Next.js 16 with full technical SEO and llms.txt support before our Q2 launch.",
      status: "new",
      notes: "Sample seeded inquiry",
    });
  }

  console.log("Database seed completed successfully across all collections.");
  process.exit(0);
}

seed().catch((error: unknown) => {
  console.error("Seed failed:", error);
  process.exit(1);
});
