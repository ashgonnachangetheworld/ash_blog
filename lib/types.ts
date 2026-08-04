export type Locale = "ko" | "en";

export type Section =
  | { type: "lead" | "paragraph"; text: string }
  | { type: "heading"; level: 2 | 3; text: string }
  | { type: "image"; src: string; alt: string; caption?: string }
  | { type: "gallery"; images: { src: string; alt: string; caption?: string }[] }
  | { type: "accordion"; items: { title: string; content: string }[] }
  | { type: "tabs"; items: { label: string; content: string }[] }
  | { type: "comparison"; columns: string[]; rows: string[][] }
  | { type: "callout"; tone?: "neutral" | "accent" | "warning"; title?: string; text: string }
  | { type: "quote"; text: string; attribution?: string }
  | { type: "divider" }
  | { type: "cta"; label: string; href: string };

export interface LocalizedPost {
  title: string;
  summary: string;
  seoDescription?: string;
  sections: Section[];
}

export interface Post {
  schemaVersion: 1;
  postId: string;
  slug: string;
  publishedAt: string;
  author: string;
  categoryPath: string;
  tags: string[];
  featured?: boolean;
  cover?: { src: string; alt: Record<Locale, string> };
  locales: Partial<Record<Locale, LocalizedPost>>;
}

export interface CategoryConfig {
  path: string;
  label: Record<Locale, string>;
}

export interface SiteConfig {
  name: string;
  tagline: Record<Locale, string>;
  bio: Record<Locale, string>;
  accentColor: string;
  logo: string;
  categories: CategoryConfig[];
  socialLinks: { label: string; href: string }[];
  defaultCta: { label: Record<Locale, string>; href: string };
}
