/**
 * Smart Paste & Markdown/ChatGPT Transformer for Custom CMS Editor.
 * Converts pasted ChatGPT Markdown, HTML tables, and FAQ Q&A sections
 * into clean, theme-safe semantic HTML with interactive <details> FAQs.
 */

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatInlineMarkdown(text: string): string {
  let out = escapeHtml(text);
  // Inline code
  out = out.replace(/`([^`]+)`/g, "<code>$1</code>");
  // Links [label](url)
  out = out.replace(
    /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,
    '<a href="$2" target="_blank" rel="noreferrer">$1</a>'
  );
  // Bold + Italic ***text***
  out = out.replace(/\*\*\*([^*]+)\*\*\*/g, "<strong><em>$1</em></strong>");
  // Bold **text** or __text__
  out = out.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  out = out.replace(/__([^_]+)__/g, "<strong>$1</strong>");
  // Italic *text* or _text_
  out = out.replace(/(^|[^*])\*([^*\n]+)\*(?!\*)/g, "$1<em>$2</em>");
  out = out.replace(/(^|[^_])_([^_\n]+)_(?!_)/g, "$1<em>$2</em>");
  // Strikethrough ~~text~~
  out = out.replace(/~~([^~]+)~~/g, "<s>$1</s>");
  return out;
}

function isMarkdownTableSeparator(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed.includes("-")) return false;
  // Matches | --- | :---: | ---: | or --- | ---
  return /^\|?(\s*:?-{2,}:?\s*\|)+\s*:?-{2,}:?\s*\|?$/.test(trimmed);
}

function splitMarkdownRow(line: string): string[] {
  const trimmed = line.trim().replace(/^\|/, "").replace(/\|$/, "");
  return trimmed.split("|").map((cell) => cell.trim());
}

function buildFaqHtml(question: string, answerParagraphs: string[]): string {
  const cleanQ = formatInlineMarkdown(
    question
      .replace(/^#+\s*/, "")
      .replace(/^\*{1,2}/, "")
      .replace(/\*{1,2}$/, "")
      .replace(/^(?:Q\d*|Question)\s*[:.-]\s*/i, "")
      .trim()
  );

  const cleanAns = answerParagraphs
    .map((p) => {
      const cleaned = p
        .replace(/^\*{1,2}(?:A\d*|Answer)\s*[:.-]\*{1,2}\s*/i, "")
        .replace(/^(?:A\d*|Answer)\s*[:.-]\s*/i, "")
        .trim();
      return cleaned ? `<p>${formatInlineMarkdown(cleaned)}</p>` : "";
    })
    .filter(Boolean)
    .join("");

  return `<details class="cms-faq"><summary>${cleanQ}</summary><div class="cms-faq-body">${
    cleanAns || "<p>Add answer details...</p>"
  }</div></details>`;
}

/**
 * Converts plain text or ChatGPT Markdown (headings, tables, lists, FAQs, bold/italic)
 * into clean HTML matching `.article-prose`.
 */
export function markdownOrTextToHtml(rawText: string): string {
  const text = rawText.replace(/\r\n/g, "\n").trim();
  if (!text) return "";

  const lines = text.split("\n");
  const blocks: string[] = [];
  let i = 0;
  let inFaqSection = false;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    // Skip blank lines
    if (!trimmed) {
      i++;
      continue;
    }

    // 1. Horizontal rule
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      blocks.push("<hr/>");
      i++;
      continue;
    }

    // 2. Code fence ```
    if (trimmed.startsWith("```")) {
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(escapeHtml(lines[i]));
        i++;
      }
      i++; // skip closing ```
      blocks.push(`<pre><code>${codeLines.join("\n")}</code></pre>`);
      continue;
    }

    // 3. Markdown Table detection: header row + separator row
    if (
      trimmed.includes("|") &&
      i + 1 < lines.length &&
      isMarkdownTableSeparator(lines[i + 1])
    ) {
      const headers = splitMarkdownRow(trimmed);
      i += 2; // skip header + separator
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().includes("|")) {
        rows.push(splitMarkdownRow(lines[i]));
        i++;
      }

      const thead = `<thead><tr>${headers
        .map((h) => `<th>${formatInlineMarkdown(h)}</th>`)
        .join("")}</tr></thead>`;

      const tbody =
        rows.length > 0
          ? `<tbody>${rows
              .map(
                (r) =>
                  `<tr>${headers
                    .map((_, idx) => `<td>${formatInlineMarkdown(r[idx] || "")}</td>`)
                    .join("")}</tr>`
              )
              .join("")}</tbody>`
          : "";

      blocks.push(`<table>${thead}${tbody}</table>`);
      continue;
    }

    // 4. Tab-separated table (Excel / Sheets / copied table)
    if (
      trimmed.includes("\t") &&
      i + 1 < lines.length &&
      lines[i + 1].includes("\t")
    ) {
      const tableLines: string[][] = [];
      while (i < lines.length && lines[i].includes("\t")) {
        tableLines.push(lines[i].split("\t").map((c) => c.trim()));
        i++;
      }
      const headers = tableLines[0];
      const bodyRows = tableLines.slice(1);
      const thead = `<thead><tr>${headers
        .map((h) => `<th>${formatInlineMarkdown(h)}</th>`)
        .join("")}</tr></thead>`;
      const tbody =
        bodyRows.length > 0
          ? `<tbody>${bodyRows
              .map(
                (r) =>
                  `<tr>${headers
                    .map((_, idx) => `<td>${formatInlineMarkdown(r[idx] || "")}</td>`)
                    .join("")}</tr>`
              )
              .join("")}</tbody>`
          : "";
      blocks.push(`<table>${thead}${tbody}</table>`);
      continue;
    }

    // 5. Explicit FAQ pattern: Q: ... followed by A: ... OR inside FAQ section
    const isExplicitQ = /^(?:\*{1,2})?(?:Q\d*|Question)\s*[:.-]\s*(.+)/i.test(trimmed);
    const isFaqSubQuestion =
      inFaqSection &&
      (/^(?:#{2,4}\s+.+\?)/.test(trimmed) ||
        /^(?:\d+\.\s*)?\*\*[^*]+\?\*\*\s*$/.test(trimmed) ||
        /^(?:\d+\.\s+)?[^#].{4,}\?\s*$/.test(trimmed));

    if (isExplicitQ || isFaqSubQuestion) {
      const qLine = trimmed;
      i++;
      // Skip blank lines between Q and A
      while (i < lines.length && !lines[i].trim()) i++;

      const ansLines: string[] = [];
      while (i < lines.length) {
        const nextTrim = lines[i].trim();
        if (!nextTrim) {
          // Stop if blank line followed by another Question or Heading
          if (
            i + 1 < lines.length &&
            (/^(?:\*{1,2})?(?:Q\d*|Question)\s*[:.-]/i.test(lines[i + 1].trim()) ||
              /^#{1,4}\s+/.test(lines[i + 1].trim()) ||
              (inFaqSection &&
                /^(?:\d+\.\s*)?\*\*[^*]+\?\*\*/.test(lines[i + 1].trim())))
          ) {
            i++;
            break;
          }
          i++;
          continue;
        }
        if (
          /^(?:\*{1,2})?(?:Q\d*|Question)\s*[:.-]/i.test(nextTrim) ||
          /^#{1,4}\s+/.test(nextTrim)
        ) {
          break;
        }
        ansLines.push(nextTrim);
        i++;
      }

      blocks.push(buildFaqHtml(qLine, ansLines));
      continue;
    }

    // 6. Headings (#, ##, ###, ####)
    const headingMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      const level = Math.min(3, headingMatch[1].length);
      const headingText = headingMatch[2].trim();
      inFaqSection = /(faq|frequently asked questions)/i.test(headingText);
      blocks.push(`<h${level}>${formatInlineMarkdown(headingText)}</h${level}>`);
      i++;
      continue;
    }

    // 7. Blockquote (> text)
    if (trimmed.startsWith(">")) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) {
        quoteLines.push(formatInlineMarkdown(lines[i].trim().replace(/^>\s?/, "")));
        i++;
      }
      blocks.push(`<blockquote><p>${quoteLines.join("<br/>")}</p></blockquote>`);
      continue;
    }

    // 8. Unordered List (- or * or •)
    if (/^([-*•])\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^([-*•])\s+/.test(lines[i].trim())) {
        items.push(
          `<li>${formatInlineMarkdown(lines[i].trim().replace(/^([-*•])\s+/, ""))}</li>`
        );
        i++;
      }
      blocks.push(`<ul>${items.join("")}</ul>`);
      continue;
    }

    // 9. Ordered List (1. 2. ...)
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(
          `<li>${formatInlineMarkdown(lines[i].trim().replace(/^\d+\.\s+/, ""))}</li>`
        );
        i++;
      }
      blocks.push(`<ol>${items.join("")}</ol>`);
      continue;
    }

    // 10. Normal Paragraph (collect consecutive text lines)
    const paraLines: string[] = [];
    while (i < lines.length) {
      const cur = lines[i].trim();
      if (
        !cur ||
        /^#{1,4}\s+/.test(cur) ||
        cur.startsWith(">") ||
        cur.startsWith("```") ||
        /^([-*•])\s+/.test(cur) ||
        /^\d+\.\s+/.test(cur) ||
        /^(-{3,}|\*{3,}|_{3,})$/.test(cur) ||
        (cur.includes("|") &&
          i + 1 < lines.length &&
          isMarkdownTableSeparator(lines[i + 1])) ||
        /^(?:\*{1,2})?(?:Q\d*|Question)\s*[:.-]/i.test(cur)
      ) {
        break;
      }
      paraLines.push(formatInlineMarkdown(cur));
      i++;
    }
    if (paraLines.length > 0) {
      blocks.push(`<p>${paraLines.join(" ")}</p>`);
    }
  }

  return blocks.join("");
}

/**
 * Cleans external pasted HTML (e.g., direct copy-paste from ChatGPT browser UI)
 * by removing inline dark/light background styles and converting Q&A / FAQ patterns
 * into interactive <details class="cms-faq"> accordions.
 */
export function sanitizeAndFormatPastedHtml(rawHtml: string): string {
  if (typeof DOMParser === "undefined") {
    return rawHtml;
  }

  const parser = new DOMParser();
  const doc = parser.parseFromString(rawHtml, "text/html");

  // Remove script/style/meta tags
  doc.querySelectorAll("script, style, meta, link, button, svg").forEach((el) => el.remove());

  const allowedTags = new Set([
    "H1",
    "H2",
    "H3",
    "H4",
    "P",
    "STRONG",
    "B",
    "EM",
    "I",
    "U",
    "S",
    "DEL",
    "UL",
    "OL",
    "LI",
    "BLOCKQUOTE",
    "TABLE",
    "THEAD",
    "TBODY",
    "TR",
    "TH",
    "TD",
    "A",
    "IMG",
    "HR",
    "BR",
    "PRE",
    "CODE",
    "DETAILS",
    "SUMMARY",
  ]);

  function cleanNode(node: Node): Node | null {
    if (node.nodeType === Node.TEXT_NODE) {
      return doc.createTextNode(node.textContent || "");
    }
    if (node.nodeType !== Node.ELEMENT_NODE) {
      return null;
    }

    const el = node as HTMLElement;
    const tag = el.tagName.toUpperCase();

    // Unwrap container divs/spans/sections/articles while keeping children
    if (!allowedTags.has(tag)) {
      const frag = doc.createDocumentFragment();
      el.childNodes.forEach((child) => {
        const cleaned = cleanNode(child);
        if (cleaned) frag.appendChild(cleaned);
      });
      return frag;
    }

    // Normalize H4 -> H3
    const targetTag = tag === "H4" ? "h3" : tag.toLowerCase();
    const cleanEl = doc.createElement(targetTag);

    if (targetTag === "a") {
      const href = el.getAttribute("href");
      if (href && /^https?:\/\//i.test(href)) {
        cleanEl.setAttribute("href", href);
        cleanEl.setAttribute("target", "_blank");
        cleanEl.setAttribute("rel", "noreferrer");
      }
    } else if (targetTag === "img") {
      const src = el.getAttribute("src");
      if (src) cleanEl.setAttribute("src", src);
      const alt = el.getAttribute("alt");
      if (alt) cleanEl.setAttribute("alt", alt);
    } else if (targetTag === "details") {
      cleanEl.className = "cms-faq";
    }

    el.childNodes.forEach((child) => {
      const cleaned = cleanNode(child);
      if (cleaned) cleanEl.appendChild(cleaned);
    });

    // Drop empty paragraphs
    if (targetTag === "p" && !cleanEl.textContent?.trim() && !cleanEl.querySelector("img")) {
      return null;
    }

    return cleanEl;
  }

  const container = doc.createElement("div");
  doc.body.childNodes.forEach((child) => {
    const cleaned = cleanNode(child);
    if (cleaned) container.appendChild(cleaned);
  });

  // Auto-convert Q:/A: or FAQ sections in HTML into interactive <details class="cms-faq">
  const children = Array.from(container.children);
  const transformed = doc.createElement("div");
  let inFaq = false;

  for (let idx = 0; idx < children.length; idx++) {
    const el = children[idx];
    const tag = el.tagName.toUpperCase();
    const text = (el.textContent || "").trim();

    if (/^H[1-3]$/.test(tag)) {
      if (/(faq|frequently asked questions)/i.test(text)) {
        inFaq = true;
        transformed.appendChild(el.cloneNode(true));
        continue;
      } else if (!text.endsWith("?")) {
        inFaq = false;
      }
    }

    const isExplicitQ = /^(?:Q\d*|Question)\s*[:.-]\s*/i.test(text);
    const isFaqQuestionBlock =
      inFaq &&
      ((/^H[2-3]$/.test(tag) && text.endsWith("?")) ||
        (tag === "P" && text.endsWith("?") && el.querySelector("strong, b")));

    if ((isExplicitQ || isFaqQuestionBlock) && idx + 1 < children.length) {
      const nextEl = children[idx + 1];
      const nextTag = nextEl.tagName.toUpperCase();
      if (nextTag === "P" || nextTag === "UL" || nextTag === "OL") {
        const details = doc.createElement("details");
        details.className = "cms-faq";

        const summary = doc.createElement("summary");
        summary.textContent = text.replace(/^(?:Q\d*|Question)\s*[:.-]\s*/i, "");
        details.appendChild(summary);

        const body = doc.createElement("div");
        body.className = "cms-faq-body";
        const ansClone = nextEl.cloneNode(true) as HTMLElement;
        if (ansClone.tagName.toUpperCase() === "P") {
          ansClone.innerHTML = ansClone.innerHTML.replace(
            /^(?:<strong[^>]*>|<b[^>]*>)?(?:A\d*|Answer)\s*[:.-]\s*(?:<\/strong>|<\/b>)?\s*/i,
            ""
          );
        }
        body.appendChild(ansClone);
        details.appendChild(body);
        transformed.appendChild(details);
        idx++; // skip consumed answer node
        continue;
      }
    }

    transformed.appendChild(el.cloneNode(true));
  }

  return transformed.innerHTML;
}

/**
 * Decides whether pasted clipboard content is Markdown/plain-text or Rich HTML
 * and returns clean, formatted CMS HTML.
 */
export function smartTransformPaste(htmlData: string, plainTextData: string): string {
  const text = (plainTextData || "").trim();
  const html = (htmlData || "").trim();

  // Detect strong Markdown cues in plain text (from ChatGPT "Copy" button, VS Code, etc.)
  const looksLikeMarkdown =
    /^#{1,4}\s+/m.test(text) ||
    /^\|.+\|\s*\n\|?\s*:?-{2,}/m.test(text) ||
    /\*\*[^*\n]+\*\*/.test(text) ||
    /^(?:Q\d*|Question)\s*[:.-]/im.test(text);

  // If no rich HTML or plain text is clearly Markdown without HTML table/heading tags
  const hasRichStructureInHtml = /<(h[1-4]|table|ul|ol|strong|blockquote)\b/i.test(html);

  if (!html || (looksLikeMarkdown && !hasRichStructureInHtml)) {
    return markdownOrTextToHtml(text);
  }

  // If HTML has rich ChatGPT tags (headings, tables, lists, bold), sanitize & format FAQs
  if (hasRichStructureInHtml) {
    return sanitizeAndFormatPastedHtml(html);
  }

  return markdownOrTextToHtml(text);
}
