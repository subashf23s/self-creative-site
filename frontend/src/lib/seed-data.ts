import type { PageRecord, PageType, SectionBlock, SectionType, SiteSettings } from "@/types/cms";

const NOW = "2026-11-30T09:00:00.000Z";

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  brandName: "Northstar Digital",
  tagline: "Modern web platforms, cloud architecture, and digital growth.",
  accentColor: "#2563eb",
  navLinks: [
    { label: "Home", href: "/" },
    { label: "About", href: "/about" },
    { label: "Services", href: "/services" },
    { label: "Solutions", href: "/landing" },
    { label: "Blog", href: "/blog" },
    { label: "Contact", href: "/contact" },
  ],
  headerCtaLabel: "Get Started",
  headerCtaHref: "/contact",
  footerDescription:
    "We partner with ambitious teams to design, build, and scale resilient digital products and high-converting web experiences.",
  footerColumns: [
    {
      title: "Company",
      links: [
        { label: "About Us", href: "/about" },
        { label: "Services", href: "/services" },
        { label: "Blog & News", href: "/blog" },
        { label: "Contact", href: "/contact" },
      ],
    },
    {
      title: "Solutions",
      links: [
        { label: "Enterprise Launch", href: "/landing" },
        { label: "Cloud Architecture", href: "/services" },
        { label: "Design Systems", href: "/services" },
      ],
    },
  ],
  legalLinks: [
    { label: "Privacy Policy", href: "/privacy-policy" },
    { label: "Terms of Service", href: "/terms" },
  ],
  copyrightText: "Northstar Digital Inc. All rights reserved.",
  updatedAt: NOW,
};

export const DEFAULT_PAGES: PageRecord[] = [
  {
    slug: "home",
    title: "Home",
    pageType: "home",
    status: "published",
    seo: {
      metaTitle: "Northstar Digital — High-Velocity Web & Cloud Solutions",
      metaDescription:
        "Design, build, and launch dynamic digital experiences with enterprise reliability.",
    },
    createdAt: NOW,
    updatedAt: NOW,
    publishedAt: NOW,
    sections: [
      {
        id: "hero-home",
        type: "hero",
        visible: true,
        alignment: "center",
        badge: "New: Dynamic Page Builder 2.0",
        headline: "Build digital experiences that convert and scale effortlessly",
        subheadline:
          "Northstar Digital combines strategy, modern engineering, and composable content architecture so your team can launch pages in minutes—not weeks.",
        primaryCtaLabel: "Explore Services",
        primaryCtaHref: "/services",
        secondaryCtaLabel: "Book a Consultation",
        secondaryCtaHref: "/contact",
      },
      {
        id: "features-home",
        type: "features",
        visible: true,
        eyebrow: "Why Northstar",
        heading: "Everything your brand needs to ship faster",
        subheading:
          "Modular architecture built for marketing agility, Core Web Vitals performance, and enterprise security.",
        columns: 3,
        items: [
          {
            title: "Composable Page Sections",
            description:
              "Assemble landing pages, product showcases, and editorial hubs from battle-tested, accessible building blocks.",
            icon: "Layers",
            href: "/services",
          },
          {
            title: "Cloud-Native Performance",
            description:
              "Serverless APIs and edge-cached rendering deliver sub-second page loads across every device.",
            icon: "Zap",
            href: "/landing",
          },
          {
            title: "Governance & Publishing",
            description:
              "Draft, review, and publish updates with confidence—keeping brand consistency intact across every route.",
            icon: "ShieldCheck",
            href: "/about",
          },
        ],
      },
      {
        id: "social-home",
        type: "social_proof",
        visible: true,
        heading: "Trusted by product-led teams worldwide",
        logos: ["AetherLabs", "VertexPay", "Kinetix", "Lumina Health", "StrataCloud"],
        stats: [
          { value: "99.98%", label: "Platform Uptime" },
          { value: "3.4x", label: "Faster Page Launches" },
          { value: "140+", label: "Enterprise Deployments" },
          { value: "42ms", label: "Median Edge Latency" },
        ],
        testimonials: [
          {
            quote:
              "Moving to Northstar cut our campaign launch cycle from two weeks to twenty minutes without sacrificing design quality.",
            author: "Elena Rostova",
            role: "VP of Marketing",
            company: "AetherLabs",
          },
          {
            quote:
              "Our engineering and marketing teams finally share a single source of truth. Every section looks crisp out of the box.",
            author: "Marcus Vance",
            role: "Head of Digital",
            company: "VertexPay",
          },
        ],
      },
      {
        id: "cta-home",
        type: "cta_banner",
        visible: true,
        heading: "Ready to modernize your client web presence?",
        subheading:
          "Talk with our architecture team or launch a tailored pilot in under a week.",
        primaryCtaLabel: "Start a Project",
        primaryCtaHref: "/contact",
        secondaryCtaLabel: "View Case Studies",
        secondaryCtaHref: "/blog",
      },
    ],
  },
  {
    slug: "about",
    title: "About Us",
    pageType: "about",
    status: "published",
    seo: {
      metaTitle: "About Us — Northstar Digital",
      metaDescription: "Learn about our mission, engineering standards, and leadership team.",
    },
    createdAt: NOW,
    updatedAt: NOW,
    publishedAt: NOW,
    sections: [
      {
        id: "hero-about",
        type: "hero",
        visible: true,
        alignment: "left",
        badge: "Our Story",
        headline: "We believe great software should empower every team, not gatekeep them.",
        subheadline:
          "Founded in 2021, Northstar Digital helps growing organizations bridge the gap between custom engineering and effortless content operations.",
        primaryCtaLabel: "Meet Our Services",
        primaryCtaHref: "/services",
      },
      {
        id: "split-about",
        type: "content_split",
        visible: true,
        eyebrow: "Our Approach",
        heading: "Craftsmanship meets operational speed",
        body: "Traditional agencies hand over static codebases that require developer tickets for every headline change. Generic website builders trade away performance and security. We engineer composable systems that give you both.",
        imageLabel: "Design & Engineering Studio",
        imagePosition: "right",
        bullets: [
          "Accessible WCAG AA components by default",
          "Serverless AWS backends with zero idle overhead",
          "Structured content schemas with instant publishing",
        ],
        ctaLabel: "Work With Us",
        ctaHref: "/contact",
      },
      {
        id: "social-about",
        type: "social_proof",
        visible: true,
        heading: "By the numbers",
        logos: [],
        stats: [
          { value: "45+", label: "Engineers & Designers" },
          { value: "12", label: "Countries Served" },
          { value: "98%", label: "Client Retention" },
          { value: "2021", label: "Founded" },
        ],
        testimonials: [],
      },
    ],
  },
  {
    slug: "services",
    title: "Services & Products",
    pageType: "services",
    status: "published",
    seo: {
      metaTitle: "Services & Products — Northstar Digital",
      metaDescription: "Explore our web platform engineering, design systems, and cloud services.",
    },
    createdAt: NOW,
    updatedAt: NOW,
    publishedAt: NOW,
    sections: [
      {
        id: "hero-services",
        type: "hero",
        visible: true,
        alignment: "center",
        badge: "Capabilities",
        headline: "End-to-end digital product & web engineering",
        subheadline:
          "From initial discovery and design systems to production AWS infrastructure, we deliver measurable business outcomes.",
        primaryCtaLabel: "Request a Proposal",
        primaryCtaHref: "/contact",
      },
      {
        id: "features-services",
        type: "features",
        visible: true,
        eyebrow: "Core Offerings",
        heading: "Tailored solutions for every stage of growth",
        columns: 2,
        items: [
          {
            title: "Composable Web Platforms",
            description:
              "Next.js 16 frontends paired with dynamic CMS workflows so marketing teams can build and publish pages independently.",
            icon: "LayoutGrid",
          },
          {
            title: "AWS Serverless Backends",
            description:
              "Resilient HTTP APIs, Cognito authentication, and DynamoDB single-table architectures designed for scale.",
            icon: "Cloud",
          },
          {
            title: "Brand & Design Systems",
            description:
              "Cohesive component libraries, typography scales, and responsive layouts built for conversion and clarity.",
            icon: "Palette",
          },
          {
            title: "Performance & SEO Audits",
            description:
              "Core Web Vitals optimization, structured metadata, and semantic accessibility improvements.",
            icon: "Gauge",
          },
        ],
      },
      {
        id: "faq-services",
        type: "faq",
        visible: true,
        heading: "Frequently asked questions",
        subheading: "Clear answers about timelines, ownership, and ongoing support.",
        items: [
          {
            question: "Can our non-technical team create new pages after launch?",
            answer:
              "Yes. Every project includes an Admin Dashboard where your team can create pages, arrange dynamic sections, preview drafts, and publish live.",
          },
          {
            question: "How long does a typical implementation take?",
            answer:
              "Most client platforms launch in 3 to 6 weeks, starting with a working clickable prototype in week one.",
          },
          {
            question: "Do we own the source code and cloud infrastructure?",
            answer:
              "100%. Everything is deployed into your AWS account and Git repositories with full documentation.",
          },
        ],
      },
      {
        id: "cta-services",
        type: "cta_banner",
        visible: true,
        heading: "Have a specific roadmap in mind?",
        subheading: "Share your goals and we will prepare a clear scope and timeline.",
        primaryCtaLabel: "Contact Our Team",
        primaryCtaHref: "/contact",
      },
    ],
  },
  {
    slug: "landing",
    title: "Enterprise Launch Suite",
    pageType: "landing",
    status: "published",
    seo: {
      metaTitle: "Enterprise Launch Suite — Northstar Digital",
      metaDescription: "Launch high-converting campaign and product pages in minutes.",
    },
    createdAt: NOW,
    updatedAt: NOW,
    publishedAt: NOW,
    sections: [
      {
        id: "hero-landing",
        type: "hero",
        visible: true,
        alignment: "center",
        badge: "Campaign Edition",
        headline: "Launch high-converting landing pages without waiting on sprints",
        subheadline:
          "Empower growth teams with pre-approved, brand-safe sections, instant publishing, and built-in lead capture.",
        primaryCtaLabel: "Claim Your Demo",
        primaryCtaHref: "/contact",
        secondaryCtaLabel: "See Features",
        secondaryCtaHref: "/services",
      },
      {
        id: "split-landing",
        type: "content_split",
        visible: true,
        eyebrow: "Built for Conversion",
        heading: "Turn visitor attention into qualified pipeline",
        body: "Every millisecond matters when running paid acquisition. Our cached rendering pipeline keeps Largest Contentful Paint under 1 second while giving your team full control over headlines, social proof, and calls to action.",
        imageLabel: "Conversion Analytics Preview",
        imagePosition: "left",
        bullets: [
          "Instant draft-to-publish workflow",
          "Built-in SEO meta titles and descriptions per page",
          "Integrated contact & lead capture forms",
        ],
      },
      {
        id: "cta-landing",
        type: "cta_banner",
        visible: true,
        heading: "Start your 14-day pilot today",
        subheading: "Zero lock-in. Full source access and dedicated onboarding.",
        primaryCtaLabel: "Get Started Now",
        primaryCtaHref: "/contact",
      },
    ],
  },
  {
    slug: "blog",
    title: "Blog & News",
    pageType: "blog",
    status: "published",
    seo: {
      metaTitle: "Blog & News — Northstar Digital",
      metaDescription: "Insights on web architecture, design systems, and product growth.",
    },
    createdAt: NOW,
    updatedAt: NOW,
    publishedAt: NOW,
    sections: [
      {
        id: "hero-blog",
        type: "hero",
        visible: true,
        alignment: "left",
        badge: "Editorial",
        headline: "Insights, product updates, and engineering notes",
        subheadline:
          "Practical guides on composable web architecture, Core Web Vitals, and building high-trust digital brands.",
      },
      {
        id: "grid-blog",
        type: "blog_grid",
        visible: true,
        heading: "Latest Articles",
        subheading: "Curated perspectives from our engineering and design leads.",
        posts: [
          {
            slug: "composable-sections-at-scale",
            title: "Why Composable Page Sections Outperform Rigid Templates",
            excerpt:
              "How structured section blocks give marketing teams creative freedom while keeping codebases maintainable.",
            category: "Architecture",
            date: "Nov 24, 2026",
            readTime: "5 min read",
            author: "Elena Rostova",
            content:
              "Modern websites evolve weekly. When every landing page requires custom one-off markup, teams accumulate technical debt rapidly. By modeling pages as an ordered list of typed section blocks—Hero, Value Props, Social Proof, CTA Banners—organizations gain both visual consistency and rapid iteration speed.",
          },
          {
            slug: "nextjs-cache-components-guide",
            title: "Sub-Second Public Pages with Next.js Cache Components",
            excerpt:
              "Designing clean boundaries between cached public shells and authenticated admin dashboards.",
            category: "Engineering",
            date: "Nov 18, 2026",
            readTime: "6 min read",
            author: "Devon Park",
            content:
              "Public marketing pages are read thousands of times for every admin edit. Using explicit cache scopes and tag-based invalidation lets visitors enjoy instant responses while admins see their published updates immediately.",
          },
          {
            slug: "designing-high-trust-b2b-pages",
            title: "Anatomy of a High-Trust B2B Landing Page",
            excerpt:
              "Pairing clear value propositions with verifiable social proof and friction-free calls to action.",
            category: "Design",
            date: "Nov 10, 2026",
            readTime: "4 min read",
            author: "Nadia Chen",
            content:
              "Visitors decide within seconds whether your offering solves their problem. Lead with a concrete outcome in your hero section, back it up with customer metrics and testimonials, and finish with a clear next step.",
          },
        ],
      },
    ],
  },
  {
    slug: "contact",
    title: "Contact Us",
    pageType: "contact",
    status: "published",
    seo: {
      metaTitle: "Contact Us — Northstar Digital",
      metaDescription: "Get in touch with our team for project inquiries and support.",
    },
    createdAt: NOW,
    updatedAt: NOW,
    publishedAt: NOW,
    sections: [
      {
        id: "hero-contact",
        type: "hero",
        visible: true,
        alignment: "left",
        badge: "Get in Touch",
        headline: "Let’s build something remarkable together",
        subheadline:
          "Tell us about your timeline, goals, or technical requirements. Our team responds within one business day.",
      },
      {
        id: "form-contact",
        type: "contact_form",
        visible: true,
        heading: "Send us a message",
        subheading:
          "Fill out the form and your inquiry will be routed directly to our Admin Dashboard.",
        email: "hello@northstardigital.example",
        phone: "+1 (415) 555-0194",
        address: "548 Market St, Suite 4200, San Francisco, CA",
        hours: "Mon – Fri, 9:00 AM – 6:00 PM PT",
      },
    ],
  },
  {
    slug: "privacy-policy",
    title: "Privacy Policy",
    pageType: "utility",
    status: "published",
    seo: {
      metaTitle: "Privacy Policy — Northstar Digital",
      metaDescription: "How we collect, use, and protect your personal information.",
    },
    createdAt: NOW,
    updatedAt: NOW,
    publishedAt: NOW,
    sections: [
      {
        id: "hero-privacy",
        type: "hero",
        visible: true,
        alignment: "left",
        badge: "Legal",
        headline: "Privacy Policy",
        subheadline: "Transparency around how we handle data across our platform.",
      },
      {
        id: "body-privacy",
        type: "rich_text",
        visible: true,
        heading: "1. Information We Collect",
        lastUpdated: "November 30, 2026",
        body: "We collect information you voluntarily provide when submitting contact forms, subscribing to updates, or communicating with our team. This may include your name, email address, company name, and message contents.\n\n2. How We Use Information\nWe use collected information solely to respond to your inquiries, deliver requested services, and maintain platform security. We never sell personal data to third parties.\n\n3. Data Retention & Security\nAll administrative sessions use HttpOnly cookies and encrypted transport. Contact submissions are stored securely and may be deleted upon request by contacting hello@northstardigital.example.",
      },
    ],
  },
  {
    slug: "terms",
    title: "Terms of Service",
    pageType: "utility",
    status: "published",
    seo: {
      metaTitle: "Terms of Service — Northstar Digital",
      metaDescription: "Terms governing use of the Northstar Digital website.",
    },
    createdAt: NOW,
    updatedAt: NOW,
    publishedAt: NOW,
    sections: [
      {
        id: "hero-terms",
        type: "hero",
        visible: true,
        alignment: "left",
        badge: "Legal",
        headline: "Terms of Service",
        subheadline: "Guidelines and conditions for using our website and services.",
      },
      {
        id: "body-terms",
        type: "rich_text",
        visible: true,
        heading: "1. Acceptance of Terms",
        lastUpdated: "November 30, 2026",
        body: "By accessing or using this website, you agree to be bound by these Terms of Service and all applicable laws and regulations.\n\n2. Intellectual Property\nAll content, branding, and software components published on this site remain the property of Northstar Digital Inc. or its licensors unless explicitly stated otherwise.\n\n3. Limitation of Liability\nMaterials on this website are provided on an 'as is' basis. Northstar Digital makes no warranties, expressed or implied, regarding uninterrupted availability.",
      },
    ],
  },
];

export function createDefaultSection(type: SectionType): SectionBlock {
  const id = `${type}-${Math.random().toString(36).slice(2, 8)}`;
  switch (type) {
    case "hero":
      return {
        id,
        type: "hero",
        visible: true,
        alignment: "center",
        badge: "Featured",
        headline: "Your compelling headline goes here",
        subheadline: "Describe the core value proposition clearly for your visitors.",
        primaryCtaLabel: "Get Started",
        primaryCtaHref: "/contact",
      };
    case "features":
      return {
        id,
        type: "features",
        visible: true,
        eyebrow: "Capabilities",
        heading: "Key Value Propositions",
        subheading: "Highlight what makes your offering stand out.",
        columns: 3,
        items: [
          { title: "Fast Delivery", description: "Launch new experiences in record time.", icon: "Zap" },
          { title: "Enterprise Security", description: "Built-in governance and role-based access.", icon: "ShieldCheck" },
          { title: "Modular Design", description: "Mix and match sections effortlessly.", icon: "Layers" },
        ],
      };
    case "social_proof":
      return {
        id,
        type: "social_proof",
        visible: true,
        heading: "Trusted by leading teams",
        logos: ["Acme Corp", "Globex", "Initech", "Umbrella"],
        stats: [
          { value: "99.9%", label: "Uptime" },
          { value: "2.5x", label: "Conversion Lift" },
        ],
        testimonials: [
          {
            quote: "This platform transformed how quickly we ship client pages.",
            author: "Alex Morgan",
            role: "Director of Digital",
            company: "Acme Corp",
          },
        ],
      };
    case "cta_banner":
      return {
        id,
        type: "cta_banner",
        visible: true,
        heading: "Ready to take the next step?",
        subheading: "Connect with our team to schedule a personalized walkthrough.",
        primaryCtaLabel: "Contact Us",
        primaryCtaHref: "/contact",
      };
    case "content_split":
      return {
        id,
        type: "content_split",
        visible: true,
        eyebrow: "Overview",
        heading: "Designed for clarity and impact",
        body: "Share your story, methodology, or product details in a balanced two-column layout.",
        imageLabel: "Product Showcase",
        imagePosition: "right",
        bullets: ["Structured content blocks", "Mobile-first responsive layout"],
      };
    case "blog_grid":
      return {
        id,
        type: "blog_grid",
        visible: true,
        heading: "Latest News & Insights",
        subheading: "Updates from our team.",
        posts: [
          {
            slug: "sample-article",
            title: "Announcing Our New Digital Platform",
            excerpt: "A quick look at how we help teams ship faster.",
            category: "News",
            date: "Nov 30, 2026",
            readTime: "3 min read",
            author: "Editorial Team",
            content: "Full article content goes here. Edit this in the Admin Page Builder.",
          },
        ],
      };
    case "contact_form":
      return {
        id,
        type: "contact_form",
        visible: true,
        heading: "Get in touch",
        subheading: "Send us a message and we will respond promptly.",
        email: "hello@example.com",
        phone: "+1 (555) 010-2000",
        address: "100 Main Street, Suite 200",
        hours: "Mon – Fri, 9:00 AM – 5:00 PM",
      };
    case "faq":
      return {
        id,
        type: "faq",
        visible: true,
        heading: "Frequently Asked Questions",
        items: [
          {
            question: "How do I edit this FAQ?",
            answer: "Open this page in the Admin Page Builder and update or add questions.",
          },
        ],
      };
    case "rich_text":
      return {
        id,
        type: "rich_text",
        visible: true,
        heading: "Section Heading",
        lastUpdated: "November 30, 2026",
        body: "Write your detailed policy, documentation, or long-form content here.",
      };
  }
}

export function starterSectionsForPageType(pageType: PageType): SectionBlock[] {
  switch (pageType) {
    case "home":
      return [createDefaultSection("hero"), createDefaultSection("features"), createDefaultSection("social_proof"), createDefaultSection("cta_banner")];
    case "about":
      return [createDefaultSection("hero"), createDefaultSection("content_split"), createDefaultSection("social_proof")];
    case "services":
      return [createDefaultSection("hero"), createDefaultSection("features"), createDefaultSection("faq"), createDefaultSection("cta_banner")];
    case "blog":
      return [createDefaultSection("hero"), createDefaultSection("blog_grid")];
    case "contact":
      return [createDefaultSection("hero"), createDefaultSection("contact_form")];
    case "utility":
      return [createDefaultSection("hero"), createDefaultSection("rich_text")];
    case "landing":
    default:
      return [createDefaultSection("hero"), createDefaultSection("features"), createDefaultSection("cta_banner")];
  }
}
