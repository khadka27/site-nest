export interface ArticleHeading {
  id: string;
  text: string;
  level: 1 | 2 | 3;
}

export interface ArticleKeyPoint {
  title: string;
  detail: string;
}

export type HeroStyle =
  | "editorial-split"
  | "full-bleed-overlay"
  | "minimal-centered"
  | "journal-card";

export const HERO_STYLE_OPTIONS: {
  id: HeroStyle;
  name: string;
  description: string;
}[] = [
  {
    id: "editorial-split",
    name: "Editorial Curved Split",
    description: "Light editorial panel on left beside curved visual showcase on right.",
  },
  {
    id: "full-bleed-overlay",
    name: "Obsidian Split Cover",
    description: "Dark contrast content panel on left with curved right-hand cover image.",
  },
  {
    id: "minimal-centered",
    name: "Centered Minimal",
    description: "Focused typography-first header with crisp wide image below.",
  },
  {
    id: "journal-card",
    name: "Magazine Reversed Split",
    description: "Curved left-hand showcase image paired with editorial content on right.",
  },
];

function slugifyHeading(text: string): string {
  return (
    text
      .toLowerCase()
      .replace(/<[^>]*>/g, "")
      .replace(/[^a-z0-9\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-") || "section"
  );
}

/**
 * Parses H1/H2/H3 tags in HTML content, generates unique anchor IDs,
 * injects `id="..."` attributes into headings, and returns the outline.
 */
export function processArticleHeadings(html: string): {
  html: string;
  headings: ArticleHeading[];
} {
  if (!html) return { html: "", headings: [] };

  const headings: ArticleHeading[] = [];
  const usedIds = new Map<string, number>();

  const updatedHtml = html.replace(
    /<h([1-3])([^>]*)>([\s\S]*?)<\/h\1>/gi,
    (_match, levelStr: string, attrs: string, innerHtml: string) => {
      const level = Number(levelStr) as 1 | 2 | 3;
      const plainText = innerHtml
        .replace(/<[^>]*>/g, "")
        .replace(/&nbsp;/g, " ")
        .replace(/&amp;/g, "&")
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/\s+/g, " ")
        .trim();

      if (!plainText) {
        return `<h${levelStr}${attrs}>${innerHtml}</h${levelStr}>`;
      }

      const baseId = slugifyHeading(plainText);
      const count = usedIds.get(baseId) ?? 0;
      usedIds.set(baseId, count + 1);
      const uniqueId = count === 0 ? baseId : `${baseId}-${count + 1}`;

      headings.push({
        id: uniqueId,
        text: plainText,
        level,
      });

      const cleanedAttrs = attrs.replace(/\s+id=["'][^"']*["']/i, "");
      return `<h${levelStr}${cleanedAttrs} id="${uniqueId}">${innerHtml}</h${levelStr}>`;
    }
  );

  return { html: updatedHtml, headings };
}

export function estimateReadTime(html: string): string {
  const plainText = (html || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  const words = plainText ? plainText.split(" ").length : 0;
  const minutes = Math.max(1, Math.ceil(words / 210));
  return `${minutes} min read`;
}
