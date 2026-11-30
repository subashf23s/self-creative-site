export const PAGE_TYPES = [
  "home",
  "about",
  "services",
  "landing",
  "blog",
  "contact",
  "utility",
] as const;

export type PageType = (typeof PAGE_TYPES)[number];

export const PAGE_STATUSES = ["draft", "published"] as const;
export type PageStatus = (typeof PAGE_STATUSES)[number];

export const SECTION_TYPES = [
  "hero",
  "features",
  "social_proof",
  "cta_banner",
  "content_split",
  "blog_grid",
  "contact_form",
  "faq",
  "rich_text",
] as const;

export type SectionType = (typeof SECTION_TYPES)[number];

export interface BaseSection {
  id: string;
  type: SectionType;
  visible: boolean;
}

export interface HeroSection extends BaseSection {
  type: "hero";
  badge?: string;
  headline: string;
  subheadline: string;
  primaryCtaLabel?: string;
  primaryCtaHref?: string;
  secondaryCtaLabel?: string;
  secondaryCtaHref?: string;
  alignment?: "center" | "left";
}

export interface FeatureItem {
  title: string;
  description: string;
  icon?: string;
  href?: string;
}

export interface FeaturesSection extends BaseSection {
  type: "features";
  eyebrow?: string;
  heading: string;
  subheading?: string;
  columns?: 2 | 3 | 4;
  items: FeatureItem[];
}

export interface StatItem {
  value: string;
  label: string;
}

export interface TestimonialItem {
  quote: string;
  author: string;
  role: string;
  company: string;
}

export interface SocialProofSection extends BaseSection {
  type: "social_proof";
  heading: string;
  logos: string[];
  stats: StatItem[];
  testimonials: TestimonialItem[];
}

export interface CtaBannerSection extends BaseSection {
  type: "cta_banner";
  heading: string;
  subheading: string;
  primaryCtaLabel: string;
  primaryCtaHref: string;
  secondaryCtaLabel?: string;
  secondaryCtaHref?: string;
}

export interface ContentSplitSection extends BaseSection {
  type: "content_split";
  eyebrow?: string;
  heading: string;
  body: string;
  imageLabel?: string;
  imagePosition?: "left" | "right";
  bullets?: string[];
  ctaLabel?: string;
  ctaHref?: string;
}

export interface BlogPostItem {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  date: string;
  readTime: string;
  author: string;
  content: string;
}

export interface BlogGridSection extends BaseSection {
  type: "blog_grid";
  heading: string;
  subheading?: string;
  posts: BlogPostItem[];
}

export interface ContactFormSection extends BaseSection {
  type: "contact_form";
  heading: string;
  subheading: string;
  email: string;
  phone: string;
  address: string;
  hours: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface FaqSection extends BaseSection {
  type: "faq";
  heading: string;
  subheading?: string;
  items: FaqItem[];
}

export interface RichTextSection extends BaseSection {
  type: "rich_text";
  heading?: string;
  lastUpdated?: string;
  body: string;
}

export type SectionBlock =
  | HeroSection
  | FeaturesSection
  | SocialProofSection
  | CtaBannerSection
  | ContentSplitSection
  | BlogGridSection
  | ContactFormSection
  | FaqSection
  | RichTextSection;

export interface PageSeo {
  metaTitle: string;
  metaDescription: string;
}

export interface PageRecord {
  slug: string;
  title: string;
  pageType: PageType;
  status: PageStatus;
  seo: PageSeo;
  sections: SectionBlock[];
  createdAt: string;
  updatedAt: string;
  publishedAt?: string;
}

export interface NavLink {
  label: string;
  href: string;
}

export interface FooterColumn {
  title: string;
  links: NavLink[];
}

export interface SiteSettings {
  brandName: string;
  tagline: string;
  accentColor: string;
  navLinks: NavLink[];
  headerCtaLabel: string;
  headerCtaHref: string;
  footerDescription: string;
  footerColumns: FooterColumn[];
  legalLinks: NavLink[];
  copyrightText: string;
  updatedAt: string;
}

export interface ContactSubmission {
  id: string;
  name: string;
  email: string;
  company?: string;
  subject: string;
  message: string;
  createdAt: string;
}

export const PAGE_TYPE_LABELS: Record<PageType, string> = {
  home: "Homepage",
  about: "About Page",
  services: "Services / Product",
  landing: "Landing Page",
  blog: "Blog / News",
  contact: "Contact Page",
  utility: "Utility & Legal",
};

export const SECTION_TYPE_LABELS: Record<SectionType, string> = {
  hero: "Hero Banner",
  features: "Features / Value Props",
  social_proof: "Social Proof & Testimonials",
  cta_banner: "Call to Action Banner",
  content_split: "Content + Visual Split",
  blog_grid: "Blog / News Grid",
  contact_form: "Contact Form & Info",
  faq: "FAQ Accordion",
  rich_text: "Rich Text / Legal",
};
