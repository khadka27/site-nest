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

export interface EditorialSeoInput {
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
}

function buildEditorialJsonLd(
  item: EditorialSeoInput,
  basePath: "/articles" | "/ingredients",
  schemaType: "Article" | ["Article", "DefinedTerm"]
) {
  const itemUrl = `${SITE_URL}${basePath}/${item.slug}`;
  const imageUrl = toAbsoluteUrl(item.heroImage || item.coverImage);
  const wordCount = item.content
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .split(" ")
    .filter(Boolean).length;

  const authorSchema = item.authorProfile
    ? {
        "@type": "Person",
        name: item.authorProfile.name,
        url: `${SITE_URL}/authors/${item.authorProfile.slug}`,
        ...(item.authorProfile.email ? { email: item.authorProfile.email } : {}),
        ...(item.authorProfile.expertise ? { jobTitle: item.authorProfile.expertise } : {}),
        ...(item.authorProfile.avatarUrl
          ? { image: toAbsoluteUrl(item.authorProfile.avatarUrl) }
          : {}),
        ...(getSocialSameAs(item.authorProfile.socialLinks).length > 0
          ? { sameAs: getSocialSameAs(item.authorProfile.socialLinks) }
          : {}),
      }
    : {
        "@type": "Person",
        name: item.author?.name || "Top Supplements Online Editorial Team",
      };

  const mainJsonLd = {
    "@context": "https://schema.org",
    "@type": schemaType,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": itemUrl,
    },
    ...(basePath === "/ingredients" ? { name: item.title, termCode: item.slug } : {}),
    headline: item.title,
    description: item.description || item.title,
    url: itemUrl,
    ...(imageUrl ? { image: [imageUrl] } : {}),
    ...(item.category ? { articleSection: item.category } : {}),
    wordCount,
    datePublished: new Date(item.createdAt).toISOString(),
    dateModified: new Date(item.updatedAt).toISOString(),
    author: authorSchema,
    publisher: {
      "@type": "Organization",
      name: "Top Supplements Online",
      url: SITE_URL,
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}/favicon.ico`,
      },
    },
  };

  const faqs = extractFaqsFromHtml(item.content);
  const sectionName = basePath === "/articles" ? "Articles" : "Ingredients";
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      {
        "@type": "ListItem",
        position: 2,
        name: sectionName,
        item: `${SITE_URL}${basePath}`,
      },
      { "@type": "ListItem", position: 3, name: item.title, item: itemUrl },
    ],
  };

  if (faqs.length === 0) {
    return [mainJsonLd, breadcrumbJsonLd];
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

  return [mainJsonLd, breadcrumbJsonLd, faqJsonLd];
}

/**
 * Builds rich JSON-LD structured data for an Article (+ Author Person + Publisher + optional FAQPage).
 */
export function buildArticleJsonLd(article: EditorialSeoInput) {
  return buildEditorialJsonLd(article, "/articles", "Article");
}

/**
 * Builds rich JSON-LD structured data for an Ingredient monograph (+ DefinedTerm + Author Person + optional FAQPage).
 */
export function buildIngredientJsonLd(ingredient: EditorialSeoInput) {
  return buildEditorialJsonLd(ingredient, "/ingredients", ["Article", "DefinedTerm"]);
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

  const productSchema = {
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
      name: "Top Supplements Online",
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

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: SITE_URL,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Products",
        item: `${SITE_URL}/products`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: product.name,
        item: productUrl,
      },
    ],
  };

  return [productSchema, breadcrumbSchema];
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

  const profilePage = {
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
        name: "Top Supplements Online",
        url: SITE_URL,
      },
    },
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Authors", item: `${SITE_URL}/authors` },
      { "@type": "ListItem", position: 3, name: author.name, item: authorUrl },
    ],
  };

  return [profilePage, breadcrumbJsonLd];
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
