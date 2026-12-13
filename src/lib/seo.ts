import { revalidatePath } from "next/cache";
import { SITE_URL, SITE_DOMAIN, getSubdomainUrl } from "@/lib/domain";

export interface AuthorSocialLinks {
  twitter?: string;
  linkedin?: string;
  instagram?: string;
  youtube?: string;
  facebook?: string;
  orcid?: string;
  website?: string;
}

export interface ParsedFaqItem {
  question: string;
  answer: string;
}

export function toAbsoluteUrl(pathOrUrl?: string | null): string | undefined {
  if (!pathOrUrl) return undefined;
  const trimmed = pathOrUrl.trim();
  if (!trimmed) return undefined;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `${SITE_URL}${trimmed.startsWith("/") ? "" : "/"}${trimmed}`;
}

export function normalizeSocialLinks(raw: unknown): AuthorSocialLinks {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return {};
  }
  const obj = raw as Record<string, unknown>;
  const keys: (keyof AuthorSocialLinks)[] = [
    "twitter",
    "linkedin",
    "instagram",
    "youtube",
    "facebook",
    "orcid",
    "website",
  ];
  const clean: AuthorSocialLinks = {};
  for (const k of keys) {
    const val = obj[k];
    if (typeof val === "string" && val.trim()) {
      clean[k] = val.trim();
    }
  }
  return clean;
}

export function getSocialSameAs(raw: unknown): string[] {
  const links = normalizeSocialLinks(raw);
  return Object.values(links).filter(
    (u): u is string => typeof u === "string" && /^https?:\/\//i.test(u)
  );
}

/**
 * Extracts Q&A items from `<details class="cms-faq">` blocks inside article HTML
 * so search engines also receive valid FAQPage structured data automatically.
 */
export function extractFaqsFromHtml(html: string): ParsedFaqItem[] {
  if (!html) return [];
  const items: ParsedFaqItem[] = [];
  const regex =
    /<details[^>]*class=["'][^"']*cms-faq[^"']*["'][^>]*>[\s\S]*?<summary[^>]*>([\s\S]*?)<\/summary>([\s\S]*?)<\/details>/gi;

  let match: RegExpExecArray | null;
  while ((match = regex.exec(html)) !== null) {
    const q = match[1].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    const a = match[2].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    if (q && a) {
      items.push({ question: q, answer: a });
    }
  }
  return items;
}

/**
 * Builds rich JSON-LD structured data for an Article (+ Author Person + Publisher + optional FAQPage).
 */
export function buildArticleJsonLd(article: {
  title: string;
  slug: string;
  description?: string | null;
  content: string;
  heroImage?: string | null;
  coverImage?: string | null;
  category?: string | null;
  createdAt: Date | string;
  updatedAt: Date | string;
  authorProfile?: {
    name: string;
    slug: string;
    email?: string | null;
    expertise?: string | null;
    avatarUrl?: string | null;
    socialLinks?: unknown;
  } | null;
  author?: { name: string | null } | null;
}) {
  const articleUrl = `${SITE_URL}/articles/${article.slug}`;
  const imageUrl = toAbsoluteUrl(article.heroImage || article.coverImage);
  const wordCount = article.content
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .split(" ")
    .filter(Boolean).length;

  const authorSchema = article.authorProfile
    ? {
        "@type": "Person",
        name: article.authorProfile.name,
        url: `${SITE_URL}/authors/${article.authorProfile.slug}`,
        ...(article.authorProfile.email ? { email: article.authorProfile.email } : {}),
        ...(article.authorProfile.expertise ? { jobTitle: article.authorProfile.expertise } : {}),
        ...(article.authorProfile.avatarUrl
          ? { image: toAbsoluteUrl(article.authorProfile.avatarUrl) }
          : {}),
        ...(getSocialSameAs(article.authorProfile.socialLinks).length > 0
          ? { sameAs: getSocialSameAs(article.authorProfile.socialLinks) }
          : {}),
      }
    : {
        "@type": "Person",
        name: article.author?.name || "SiteNest Botanicals Editorial Team",
      };

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": articleUrl,
    },
    headline: article.title,
    description: article.description || article.title,
    url: articleUrl,
    ...(imageUrl ? { image: [imageUrl] } : {}),
    ...(article.category ? { articleSection: article.category } : {}),
    wordCount,
    datePublished: new Date(article.createdAt).toISOString(),
    dateModified: new Date(article.updatedAt).toISOString(),
    author: authorSchema,
    publisher: {
      "@type": "Organization",
      name: "SiteNest Botanicals",
      url: SITE_URL,
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}/favicon.ico`,
      },
    },
  };

  const faqs = extractFaqsFromHtml(article.content);
  if (faqs.length === 0) {
    return [articleJsonLd];
  }

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: f.answer,
      },
    })),
  };

  return [articleJsonLd, faqJsonLd];
}

/**
 * Builds Schema.org Product JSON-LD for /products/[slug].
 */
export function buildProductJsonLd(product: {
  name: string;
  slug: string;
  subdomain: string;
  description?: string | null;
  imageUrl?: string | null;
  category?: { name: string } | null;
  updatedAt: Date | string;
}) {
  const productUrl = `${SITE_URL}/products/${product.slug}`;
  const subdomainUrl = getSubdomainUrl(product.subdomain);
  const imageUrl = toAbsoluteUrl(product.imageUrl);

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description:
      product.description ||
      `Bioactive botanical supplement formulation: ${product.name}. Microsite hosted on ${SITE_DOMAIN}.`,
    url: productUrl,
    sku: product.subdomain,
    ...(imageUrl ? { image: [imageUrl] } : {}),
    ...(product.category?.name ? { category: product.category.name } : {}),
    brand: {
      "@type": "Brand",
      name: "SiteNest Botanicals",
    },
    isRelatedTo: {
      "@type": "WebSite",
      name: `${product.name} Microsite`,
      url: subdomainUrl,
    },
    additionalProperty: [
      {
        "@type": "PropertyValue",
        name: "Dedicated Microsite",
        value: subdomainUrl,
      },
      {
        "@type": "PropertyValue",
        name: "Last Updated",
        value: new Date(product.updatedAt).toISOString(),
      },
    ],
  };
}

/**
 * Builds Schema.org ProfilePage + Person JSON-LD for /authors/[slug].
 */
export function buildAuthorJsonLd(author: {
  name: string;
  slug: string;
  email: string;
  bio?: string | null;
  expertise?: string | null;
  avatarUrl?: string | null;
  socialLinks?: unknown;
  updatedAt: Date | string;
}) {
  const authorUrl = `${SITE_URL}/authors/${author.slug}`;
  const imageUrl = toAbsoluteUrl(author.avatarUrl);
  const sameAs = getSocialSameAs(author.socialLinks);
  const knowsAbout = (author.expertise || "")
    .split(/[,;|]/)
    .map((s) => s.trim())
    .filter(Boolean);

  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    dateModified: new Date(author.updatedAt).toISOString(),
    mainEntity: {
      "@type": "Person",
      name: author.name,
      url: authorUrl,
      email: author.email,
      ...(author.bio ? { description: author.bio } : {}),
      ...(author.expertise ? { jobTitle: author.expertise } : {}),
      ...(knowsAbout.length > 0 ? { knowsAbout } : {}),
      ...(imageUrl ? { image: imageUrl } : {}),
      ...(sameAs.length > 0 ? { sameAs } : {}),
      worksFor: {
        "@type": "Organization",
        name: "SiteNest Botanicals",
        url: SITE_URL,
      },
    },
  };
}

/**
 * Safely triggers Next.js cache revalidation for sitemap.xml and content routes
 * whenever Articles, Products (Websites), or Authors are created, updated, or deleted.
 */
export function revalidateSeoPaths(paths: string[] = []) {
  try {
    revalidatePath("/sitemap.xml");
    revalidatePath("/");
    for (const p of paths) {
      revalidatePath(p);
    }
  } catch {
    // Ignore when invoked outside a Next.js request context (e.g. CLI test scripts)
  }
}
