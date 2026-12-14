"use client";

import { useState, useRef, useEffect, useCallback, useMemo } from "react";
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  List,
  ListOrdered,
  Quote,
  Table as TableIcon,
  Image as ImageIcon,
  Link2,
  Minus,
  Undo2,
  Redo2,
  ListTree,
  Eye,
  Edit3,
  Columns,
  Type,
  Loader2,
  HelpCircle,
  Clock,
  Heading1,
  Heading2,
  Heading3,
  Pilcrow,
  Code2,
} from "lucide-react";
import { processArticleHeadings, estimateReadTime } from "@/lib/articles";
import { smartTransformPaste } from "@/lib/smartPaste";
import { cn } from "@/lib/utils";

interface ArticleRichEditorProps {
  value: string;
  onChange: (html: string) => void;
}

const FONT_FAMILIES = [
  { label: "Body (Inter)", value: "var(--font-inter), sans-serif" },
  { label: "Display (Jakarta)", value: "var(--font-jakarta), sans-serif" },
  { label: "Editorial Serif", value: "Georgia, Cambria, serif" },
  { label: "Monospace", value: "var(--font-jetbrains), monospace" },
];

const FONT_SIZES = [
  { label: "Small (14px)", value: "14px" },
  { label: "Normal (16px)", value: "16px" },
  { label: "Medium (18px)", value: "18px" },
  { label: "Large (22px)", value: "22px" },
  { label: "Display (28px)", value: "28px" },
];

export default function ArticleRichEditor({
  value,
  onChange,
}: ArticleRichEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const toolbarRef = useRef<HTMLDivElement>(null);
  const imageUploadRef = useRef<HTMLInputElement>(null);
  const savedRangeRef = useRef<Range | null>(null);
  const slashTargetRef = useRef<{
    node: Node;
    startOffset: number;
    endOffset: number;
  } | null>(null);

  const [viewMode, setViewMode] = useState<"split" | "edit" | "preview">("edit");
  const [showToc, setShowToc] = useState(false);
  const [showTablePicker, setShowTablePicker] = useState(false);
  const [tableRows, setTableRows] = useState(3);
  const [tableCols, setTableCols] = useState(3);
  const [uploadingImage, setUploadingImage] = useState(false);

  // Floating selection bubble state
  const [bubble, setBubble] = useState<{
    visible: boolean;
    top: number;
    left: number;
  }>({ visible: false, top: 0, left: 0 });

  // Notion-style "/" slash command palette state
  const [slashMenu, setSlashMenu] = useState<{
    visible: boolean;
    query: string;
    top: number;
    left: number;
    selectedIndex: number;
  }>({ visible: false, query: "", top: 0, left: 0, selectedIndex: 0 });

  const lastSyncedHtmlRef = useRef<string | null>(null);

  // Sync external or initial HTML into contentEditable cleanly without resetting cursor while typing
  useEffect(() => {
    if (viewMode === "preview" || !editorRef.current) return;
    const el = editorRef.current;
    const target = value || "";

    if (
      el.innerHTML !== target &&
      (target !== lastSyncedHtmlRef.current || (el.innerHTML === "" && target !== ""))
    ) {
      el.innerHTML = target;
      lastSyncedHtmlRef.current = target;
    }
  }, [value, viewMode]);

  const syncContent = useCallback(() => {
    if (editorRef.current) {
      const html = editorRef.current.innerHTML;
      lastSyncedHtmlRef.current = html;
      onChange(html);
    }
  }, [onChange]);

  // Live auto-generated headings & reading metrics
  const { html: processedPreviewHtml, headings } = useMemo(
    () => processArticleHeadings(value),
    [value]
  );

  const { readTimeText, wordCount } = useMemo(() => {
    const plain = (value || "")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    const words = plain ? plain.split(" ").length : 0;
    return {
      readTimeText: estimateReadTime(value),
      wordCount: words,
    };
  }, [value]);

  // Save & inspect selection for floating popup toolbar
  const updateSelectionBubble = useCallback(() => {
    const selection = window.getSelection();
    if (
      !selection ||
      selection.rangeCount === 0 ||
      selection.isCollapsed ||
      !editorRef.current ||
      !wrapperRef.current
    ) {
      setBubble((prev) => (prev.visible ? { ...prev, visible: false } : prev));
      return;
    }

    const range = selection.getRangeAt(0);
    if (!editorRef.current.contains(range.commonAncestorContainer)) {
      setBubble((prev) => (prev.visible ? { ...prev, visible: false } : prev));
      return;
    }

    const selectedText = selection.toString().trim();
    if (!selectedText) {
      setBubble((prev) => (prev.visible ? { ...prev, visible: false } : prev));
      return;
    }

    savedRangeRef.current = range.cloneRange();

    const rect = range.getBoundingClientRect();
    const wrapperRect = wrapperRef.current.getBoundingClientRect();
    const minTop = (toolbarRef.current?.offsetHeight || 56) + 8;
    const preferredAbove = rect.top - wrapperRect.top - 52;
    const top =
      preferredAbove >= minTop
        ? preferredAbove
        : Math.max(minTop, rect.bottom - wrapperRect.top + 8);
    const rawLeft = rect.left - wrapperRect.left + rect.width / 2;
    const clampedLeft = Math.min(
      Math.max(170, rawLeft),
      Math.max(170, wrapperRect.width - 170)
    );

    setBubble({
      visible: true,
      top,
      left: clampedLeft,
    });
  }, []);

  useEffect(() => {
    const onSelectionChange = () => updateSelectionBubble();
    document.addEventListener("selectionchange", onSelectionChange);
    return () => document.removeEventListener("selectionchange", onSelectionChange);
  }, [updateSelectionBubble]);

  const restoreSelection = () => {
    const sel = window.getSelection();
    if (sel && savedRangeRef.current) {
      sel.removeAllRanges();
      sel.addRange(savedRangeRef.current);
    } else if (editorRef.current) {
      editorRef.current.focus();
    }
  };

  const execCmd = (command: string, val?: string) => {
    restoreSelection();
    document.execCommand(command, false, val);
    syncContent();
    setTimeout(updateSelectionBubble, 10);
  };

  const applyInlineStyle = (styleProp: "fontSize" | "fontFamily", cssValue: string) => {
    restoreSelection();
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return;

    const range = selection.getRangeAt(0);
    if (range.collapsed) return;

    const span = document.createElement("span");
    span.style[styleProp] = cssValue;

    try {
      const extracted = range.extractContents();
      span.appendChild(extracted);
      range.insertNode(span);
      selection.removeAllRanges();
      const nextRange = document.createRange();
      nextRange.selectNodeContents(span);
      selection.addRange(nextRange);
      savedRangeRef.current = nextRange.cloneRange();
    } catch {
      document.execCommand("styleWithCSS", false, "true");
      if (styleProp === "fontFamily") {
        document.execCommand("fontName", false, cssValue);
      }
    }
    syncContent();
  };

  const insertHtmlAtCursor = (html: string) => {
    restoreSelection();
    document.execCommand("insertHTML", false, html);
    syncContent();
  };

  const handleInsertTable = () => {
    const r = Math.min(12, Math.max(1, tableRows));
    const c = Math.min(8, Math.max(1, tableCols));

    let thead = "<thead><tr>";
    for (let j = 0; j < c; j++) {
      thead += `<th>Column ${j + 1}</th>`;
    }
    thead += "</tr></thead>";

    let tbody = "<tbody>";
    for (let i = 1; i < r; i++) {
      tbody += "<tr>";
      for (let j = 0; j < c; j++) {
        tbody += "<td>Cell value</td>";
      }
      tbody += "</tr>";
    }
    tbody += "</tbody>";

    insertHtmlAtCursor(`<table>${thead}${tbody}</table><p><br/></p>`);
    setShowTablePicker(false);
  };

  const handleInsertFaq = () => {
    insertHtmlAtCursor(
      `<details class="cms-faq" open><summary>What is the recommended protocol?</summary><div class="cms-faq-body"><p>Write your clear, evidence-backed answer here. Readers can click to expand or collapse this FAQ.</p></div></details><p><br/></p>`
    );
  };

  const SLASH_COMMANDS = useMemo(
    () => [
      {
        id: "h1",
        cmd: "/h1",
        label: "Heading 1",
        description: "Large primary section title",
        aliases: ["heading1", "title"],
        icon: Heading1,
      },
      {
        id: "h2",
        cmd: "/h2",
        label: "Heading 2",
        description: "Major section subheading",
        aliases: ["heading2", "subtitle"],
        icon: Heading2,
      },
      {
        id: "h3",
        cmd: "/h3",
        label: "Heading 3",
        description: "Compact subsection header",
        aliases: ["heading3"],
        icon: Heading3,
      },
      {
        id: "text",
        cmd: "/text",
        label: "Paragraph",
        description: "Standard body paragraph",
        aliases: ["p", "paragraph", "normal"],
        icon: Pilcrow,
      },
      {
        id: "bold",
        cmd: "/bold",
        label: "Bold",
        description: "Toggle strong emphasis",
        aliases: ["b", "strong"],
        icon: Bold,
      },
      {
        id: "italic",
        cmd: "/italic",
        label: "Italic",
        description: "Toggle italic styling",
        aliases: ["i", "em"],
        icon: Italic,
      },
      {
        id: "faq",
        cmd: "/faq",
        label: "FAQ Accordion",
        description: "Interactive open & close Q&A block",
        aliases: ["accordion", "qa", "question"],
        icon: HelpCircle,
      },
      {
        id: "table",
        cmd: "/table",
        label: "Table",
        description: "Responsive comparison table",
        aliases: ["grid", "compare"],
        icon: TableIcon,
      },
      {
        id: "bullet",
        cmd: "/bullet",
        label: "Bullet List",
        description: "Create a bulleted list",
        aliases: ["ul", "list"],
        icon: List,
      },
      {
        id: "numbered",
        cmd: "/numbered",
        label: "Numbered List",
        description: "Create a numbered step list",
        aliases: ["ol", "steps"],
        icon: ListOrdered,
      },
      {
        id: "quote",
        cmd: "/quote",
        label: "Blockquote",
        description: "Clinical note or research callout",
        aliases: ["callout", "cite"],
        icon: Quote,
      },
      {
        id: "code",
        cmd: "/code",
        label: "Code Block",
        description: "Monospace snippet or data block",
        aliases: ["pre", "snippet"],
        icon: Code2,
      },
      {
        id: "divider",
        cmd: "/divider",
        label: "Divider",
        description: "Horizontal section separator",
        aliases: ["hr", "line"],
        icon: Minus,
      },
      {
        id: "image",
        cmd: "/image",
        label: "Image (Auto WebP)",
        description: "Upload image & auto-convert to WebP",
        aliases: ["img", "photo", "upload"],
        icon: ImageIcon,
      },
    ],
    []
  );

  const filteredSlashCommands = useMemo(() => {
    const q = slashMenu.query.trim().toLowerCase();
    if (!q) return SLASH_COMMANDS;
    return SLASH_COMMANDS.filter(
      (c) =>
        c.cmd.slice(1).includes(q) ||
        c.label.toLowerCase().includes(q) ||
        c.aliases.some((a) => a.includes(q))
    );
  }, [SLASH_COMMANDS, slashMenu.query]);

  const detectSlashCommand = useCallback(() => {
    const selection = window.getSelection();
    if (
      !selection ||
      selection.rangeCount === 0 ||
      !selection.isCollapsed ||
      !editorRef.current ||
      !wrapperRef.current
    ) {
      setSlashMenu((prev) => (prev.visible ? { ...prev, visible: false } : prev));
      return;
    }

    const range = selection.getRangeAt(0);
    if (!editorRef.current.contains(range.startContainer)) {
      setSlashMenu((prev) => (prev.visible ? { ...prev, visible: false } : prev));
      return;
    }

    if (range.startContainer.nodeType !== Node.TEXT_NODE) {
      setSlashMenu((prev) => (prev.visible ? { ...prev, visible: false } : prev));
      return;
    }

    const fullText = range.startContainer.textContent || "";
    const textBeforeCaret = fullText.slice(0, range.startOffset);
    const match = textBeforeCaret.match(/(?:^|\s)\/([a-z0-9_-]*)$/i);

    if (!match) {
      slashTargetRef.current = null;
      setSlashMenu((prev) => (prev.visible ? { ...prev, visible: false } : prev));
      return;
    }

    const query = match[1].toLowerCase();
    const slashLength = query.length + 1;
    slashTargetRef.current = {
      node: range.startContainer,
      startOffset: range.startOffset - slashLength,
      endOffset: range.startOffset,
    };

    const caretRect = range.getBoundingClientRect();
    const fallbackRect = range.startContainer.parentElement?.getBoundingClientRect();
    const targetRect =
      caretRect.height > 0 ? caretRect : fallbackRect || editorRef.current.getBoundingClientRect();
    const wrapperRect = wrapperRef.current.getBoundingClientRect();
    const minTop = (toolbarRef.current?.offsetHeight || 56) + 6;
    const top = Math.max(minTop, targetRect.bottom - wrapperRect.top + 6);
    const rawLeft = targetRect.left - wrapperRect.left;
    const maxLeft = Math.max(12, wrapperRect.width - 280);
    const left = Math.min(Math.max(12, rawLeft), maxLeft);

    setSlashMenu((prev) => ({
      visible: true,
      query,
      top,
      left,
      selectedIndex: prev.visible && prev.query === query ? prev.selectedIndex : 0,
    }));
  }, []);

  const executeSlashCommand = useCallback(
    (cmdId: string) => {
      const target = slashTargetRef.current;
      const sel = window.getSelection();
      if (target && sel) {
        try {
          const delRange = document.createRange();
          delRange.setStart(target.node, target.startOffset);
          delRange.setEnd(target.node, target.endOffset);
          delRange.deleteContents();
          sel.removeAllRanges();
          sel.addRange(delRange);
          savedRangeRef.current = delRange.cloneRange();
        } catch {
          editorRef.current?.focus();
        }
      }
      slashTargetRef.current = null;
      setSlashMenu((prev) => ({ ...prev, visible: false }));

      switch (cmdId) {
        case "h1":
        case "h2":
        case "h3":
        case "blockquote":
          document.execCommand("formatBlock", false, cmdId);
          break;
        case "quote":
          document.execCommand("formatBlock", false, "blockquote");
          break;
        case "text":
          document.execCommand("formatBlock", false, "p");
          break;
        case "bold":
          document.execCommand("bold", false);
          break;
        case "italic":
          document.execCommand("italic", false);
          break;
        case "bullet":
          document.execCommand("insertUnorderedList", false);
          break;
        case "numbered":
          document.execCommand("insertOrderedList", false);
          break;
        case "faq":
          document.execCommand(
            "insertHTML",
            false,
            `<details class="cms-faq" open><summary>What is the recommended protocol?</summary><div class="cms-faq-body"><p>Write your clear, evidence-backed answer here. Readers can click to expand or collapse this FAQ.</p></div></details><p><br/></p>`
          );
          break;
        case "table":
          document.execCommand(
            "insertHTML",
            false,
            `<table><thead><tr><th>Compound</th><th>Standardized Dose</th><th>Primary Benefit</th></tr></thead><tbody><tr><td>Ingredient A</td><td>300 mg</td><td>Cellular support</td></tr><tr><td>Ingredient B</td><td>150 mg</td><td>Bioavailability</td></tr></tbody></table><p><br/></p>`
          );
          break;
        case "code":
          document.execCommand(
            "insertHTML",
            false,
            `<pre><code>Enter clinical note or code...</code></pre><p><br/></p>`
          );
          break;
        case "divider":
          document.execCommand("insertHTML", false, `<hr/><p><br/></p>`);
          break;
        case "image":
          imageUploadRef.current?.click();
          break;
      }

      syncContent();
    },
    [syncContent]
  );

  const handleEditorKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!slashMenu.visible || filteredSlashCommands.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSlashMenu((prev) => ({
        ...prev,
        selectedIndex: (prev.selectedIndex + 1) % filteredSlashCommands.length,
      }));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSlashMenu((prev) => ({
        ...prev,
        selectedIndex:
          (prev.selectedIndex - 1 + filteredSlashCommands.length) %
          filteredSlashCommands.length,
      }));
    } else if (e.key === "Enter" || e.key === "Tab") {
      e.preventDefault();
      const cmd = filteredSlashCommands[slashMenu.selectedIndex] || filteredSlashCommands[0];
      if (cmd) executeSlashCommand(cmd.id);
    } else if (e.key === "Escape") {
      e.preventDefault();
      setSlashMenu((prev) => ({ ...prev, visible: false }));
    }
  };

  const handleSmartPaste = (e: React.ClipboardEvent<HTMLDivElement>) => {
    e.preventDefault();
    const htmlData = e.clipboardData.getData("text/html") || "";
    const plainData = e.clipboardData.getData("text/plain") || "";

    const formattedHtml = smartTransformPaste(htmlData, plainData);
    if (formattedHtml) {
      document.execCommand("insertHTML", false, formattedHtml);
    } else if (plainData) {
      document.execCommand("insertText", false, plainData);
    }
    syncContent();
  };

  const handleInsertLink = () => {
    restoreSelection();
    const url = window.prompt("Enter destination URL (https://...)");
    if (url) {
      document.execCommand("createLink", false, url);
      syncContent();
    }
  };

  const handleInlineImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/cms/media", { method: "POST", body: formData });
      const data = await res.json();
      if (res.ok && data.media?.url) {
        insertHtmlAtCursor(
          `<img src="${data.media.url}" alt="${file.name.replace(/\.[^.]+$/, "")}" /><p><br/></p>`
        );
      } else {
        alert(data.error || "Image upload failed");
      }
    } catch {
      alert("Error uploading inline image");
    } finally {
      setUploadingImage(false);
      e.target.value = "";
    }
  };

  const scrollToEditorHeading = (index: number) => {
    if (!editorRef.current) return;
    const headingEls = editorRef.current.querySelectorAll("h1, h2, h3");
    const target = headingEls[index];
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };

  return (
    <div
      ref={wrapperRef}
      className="relative flex flex-col rounded-2xl border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] shadow-xs overflow-hidden"
    >
      {/* =================================================================== */}
      {/* FLOATING SELECTION POPUP TOOLBAR (APPEARS ON TEXT SELECTION)        */}
      {/* =================================================================== */}
      {bubble.visible && viewMode !== "preview" && (
        <div
          style={{
            top: `${bubble.top}px`,
            left: `${bubble.left}px`,
            transform: "translateX(-50%)",
          }}
          onMouseDown={(e) => e.preventDefault()}
          className="absolute z-50 flex flex-wrap items-center gap-1 rounded-2xl bg-[#111827] dark:bg-white text-white dark:text-[#111827] px-2 py-1.5 shadow-2xl border border-white/15 dark:border-black/15 max-w-[92vw]"
        >
          {/* Heading switches */}
          <button
            type="button"
            onClick={() => execCmd("formatBlock", "p")}
            className="px-2 py-1 rounded-lg text-[11px] font-semibold hover:bg-white/15 dark:hover:bg-black/10 cursor-pointer"
            title="Paragraph"
          >
            Text
          </button>
          <button
            type="button"
            onClick={() => execCmd("formatBlock", "h1")}
            className="px-2 py-1 rounded-lg text-[11px] font-bold hover:bg-white/15 dark:hover:bg-black/10 cursor-pointer"
            title="Heading 1"
          >
            H1
          </button>
          <button
            type="button"
            onClick={() => execCmd("formatBlock", "h2")}
            className="px-2 py-1 rounded-lg text-[11px] font-bold hover:bg-white/15 dark:hover:bg-black/10 cursor-pointer"
            title="Heading 2"
          >
            H2
          </button>
          <button
            type="button"
            onClick={() => execCmd("formatBlock", "h3")}
            className="px-2 py-1 rounded-lg text-[11px] font-bold hover:bg-white/15 dark:hover:bg-black/10 cursor-pointer"
            title="Heading 3"
          >
            H3
          </button>

          <span className="h-4 w-px bg-white/20 dark:bg-black/20 mx-0.5" />

          {/* Bold, Italic, Underline */}
          <button
            type="button"
            onClick={() => execCmd("bold")}
            className="p-1.5 rounded-lg hover:bg-white/15 dark:hover:bg-black/10 cursor-pointer"
            title="Bold"
          >
            <Bold className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => execCmd("italic")}
            className="p-1.5 rounded-lg hover:bg-white/15 dark:hover:bg-black/10 cursor-pointer"
            title="Italic"
          >
            <Italic className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => execCmd("underline")}
            className="p-1.5 rounded-lg hover:bg-white/15 dark:hover:bg-black/10 cursor-pointer"
            title="Underline"
          >
            <Underline className="h-3.5 w-3.5" />
          </button>

          <span className="h-4 w-px bg-white/20 dark:bg-black/20 mx-0.5" />

          {/* Quick Font Size inside Selection Popup */}
          <select
            aria-label="Selection font size"
            defaultValue=""
            onChange={(e) => {
              if (e.target.value) {
                applyInlineStyle("fontSize", e.target.value);
                e.target.value = "";
              }
            }}
            className="bg-white/10 dark:bg-black/10 text-[11px] rounded-lg px-1.5 py-1 focus:outline-none cursor-pointer"
          >
            <option value="" disabled className="text-black">
              Size
            </option>
            {FONT_SIZES.map((s) => (
              <option key={s.value} value={s.value} className="text-black">
                {s.label}
              </option>
            ))}
          </select>

          {/* Quick Font Family inside Selection Popup */}
          <select
            aria-label="Selection font family"
            defaultValue=""
            onChange={(e) => {
              if (e.target.value) {
                applyInlineStyle("fontFamily", e.target.value);
                e.target.value = "";
              }
            }}
            className="bg-white/10 dark:bg-black/10 text-[11px] rounded-lg px-1.5 py-1 focus:outline-none cursor-pointer"
          >
            <option value="" disabled className="text-black">
              Font
            </option>
            {FONT_FAMILIES.map((f) => (
              <option key={f.label} value={f.value} className="text-black">
                {f.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleInsertLink}
            className="p-1.5 rounded-lg hover:bg-white/15 dark:hover:bg-black/10 cursor-pointer"
            title="Add link"
          >
            <Link2 className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* =================================================================== */}
      {/* TOP FIXED FORMATTING & MODE BAR                                     */}
      {/* =================================================================== */}
      <div
        ref={toolbarRef}
        className="shrink-0 z-30 border-b border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#18181B] px-3 py-2.5 flex flex-wrap items-center justify-between gap-2"
      >
        <div
          className="flex flex-wrap items-center gap-1"
          onMouseDown={(e) => {
            if ((e.target as HTMLElement).tagName !== "SELECT") {
              e.preventDefault();
            }
          }}
        >
          {/* Block Level */}
          <select
            aria-label="Heading style"
            defaultValue="p"
            onChange={(e) => execCmd("formatBlock", e.target.value)}
            className="rounded-lg border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] px-2 py-1.5 text-xs font-semibold text-[#111827] dark:text-[#F9FAFB] cursor-pointer"
          >
            <option value="p">Paragraph</option>
            <option value="h1">Heading 1</option>
            <option value="h2">Heading 2</option>
            <option value="h3">Heading 3</option>
          </select>

          {/* Font Family */}
          <select
            aria-label="Font family"
            defaultValue=""
            onChange={(e) => {
              if (e.target.value) {
                applyInlineStyle("fontFamily", e.target.value);
                e.target.value = "";
              }
            }}
            className="rounded-lg border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] px-2 py-1.5 text-xs font-medium text-[#111827] dark:text-[#F9FAFB] cursor-pointer"
          >
            <option value="" disabled>
              Font family
            </option>
            {FONT_FAMILIES.map((f) => (
              <option key={f.label} value={f.value}>
                {f.label}
              </option>
            ))}
          </select>

          {/* Font Size */}
          <select
            aria-label="Font size"
            defaultValue=""
            onChange={(e) => {
              if (e.target.value) {
                applyInlineStyle("fontSize", e.target.value);
                e.target.value = "";
              }
            }}
            className="rounded-lg border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] px-2 py-1.5 text-xs font-medium text-[#111827] dark:text-[#F9FAFB] cursor-pointer"
          >
            <option value="" disabled>
              Font size
            </option>
            {FONT_SIZES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>

          <span className="h-5 w-px bg-[#E5E7EB] dark:bg-[#27272A] mx-1" />

          {/* Text marks */}
          <button
            type="button"
            onClick={() => execCmd("bold")}
            className="p-1.5 rounded-lg text-[#4B5563] dark:text-[#D4D4D8] hover:bg-white dark:hover:bg-[#27272A] hover:text-[#111827] dark:hover:text-white cursor-pointer"
            title="Bold"
          >
            <Bold className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => execCmd("italic")}
            className="p-1.5 rounded-lg text-[#4B5563] dark:text-[#D4D4D8] hover:bg-white dark:hover:bg-[#27272A] hover:text-[#111827] dark:hover:text-white cursor-pointer"
            title="Italic"
          >
            <Italic className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => execCmd("underline")}
            className="p-1.5 rounded-lg text-[#4B5563] dark:text-[#D4D4D8] hover:bg-white dark:hover:bg-[#27272A] hover:text-[#111827] dark:hover:text-white cursor-pointer"
            title="Underline"
          >
            <Underline className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => execCmd("strikeThrough")}
            className="p-1.5 rounded-lg text-[#4B5563] dark:text-[#D4D4D8] hover:bg-white dark:hover:bg-[#27272A] hover:text-[#111827] dark:hover:text-white cursor-pointer"
            title="Strikethrough"
          >
            <Strikethrough className="h-4 w-4" />
          </button>

          <span className="h-5 w-px bg-[#E5E7EB] dark:bg-[#27272A] mx-1" />

          {/* Lists & Quote */}
          <button
            type="button"
            onClick={() => execCmd("insertUnorderedList")}
            className="p-1.5 rounded-lg text-[#4B5563] dark:text-[#D4D4D8] hover:bg-white dark:hover:bg-[#27272A] hover:text-[#111827] dark:hover:text-white cursor-pointer"
            title="Bullet list"
          >
            <List className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => execCmd("insertOrderedList")}
            className="p-1.5 rounded-lg text-[#4B5563] dark:text-[#D4D4D8] hover:bg-white dark:hover:bg-[#27272A] hover:text-[#111827] dark:hover:text-white cursor-pointer"
            title="Numbered list"
          >
            <ListOrdered className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => execCmd("formatBlock", "blockquote")}
            className="p-1.5 rounded-lg text-[#4B5563] dark:text-[#D4D4D8] hover:bg-white dark:hover:bg-[#27272A] hover:text-[#111827] dark:hover:text-white cursor-pointer"
            title="Quote block"
          >
            <Quote className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => insertHtmlAtCursor("<hr/><p><br/></p>")}
            className="p-1.5 rounded-lg text-[#4B5563] dark:text-[#D4D4D8] hover:bg-white dark:hover:bg-[#27272A] hover:text-[#111827] dark:hover:text-white cursor-pointer"
            title="Divider line"
          >
            <Minus className="h-4 w-4" />
          </button>

          <span className="h-5 w-px bg-[#E5E7EB] dark:bg-[#27272A] mx-1" />

          {/* Auto Table Inserter */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowTablePicker(!showTablePicker)}
              className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs font-medium text-[#4B5563] dark:text-[#D4D4D8] hover:bg-white dark:hover:bg-[#27272A] hover:text-[#111827] dark:hover:text-white cursor-pointer"
              title="Insert auto table"
            >
              <TableIcon className="h-4 w-4" />
              <span className="hidden sm:inline">Table</span>
            </button>

            {showTablePicker && (
              <div className="absolute left-0 top-10 z-40 w-56 rounded-xl border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#18181B] p-3.5 shadow-xl space-y-3">
                <p className="text-xs font-bold text-[#111827] dark:text-[#F9FAFB]">Insert table</p>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <label className="text-[11px] text-[#6B7280]">Rows</label>
                    <input
                      type="number"
                      min={1}
                      max={12}
                      value={tableRows}
                      onChange={(e) => setTableRows(Number(e.target.value))}
                      className="w-full mt-1 rounded-lg border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#121214] px-2 py-1 text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-[#6B7280]">Columns</label>
                    <input
                      type="number"
                      min={1}
                      max={8}
                      value={tableCols}
                      onChange={(e) => setTableCols(Number(e.target.value))}
                      className="w-full mt-1 rounded-lg border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#121214] px-2 py-1 text-xs"
                    />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleInsertTable}
                  className="w-full rounded-full bg-[#111827] dark:bg-white text-white dark:text-[#111827] py-1.5 text-xs font-semibold cursor-pointer"
                >
                  Insert {tableRows} × {tableCols} table
                </button>
              </div>
            )}
          </div>

          {/* Interactive FAQ Accordion */}
          <button
            type="button"
            onClick={handleInsertFaq}
            className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs font-medium text-[#4B5563] dark:text-[#D4D4D8] hover:bg-white dark:hover:bg-[#27272A] hover:text-[#111827] dark:hover:text-white cursor-pointer"
            title="Insert FAQ Accordion (/faq)"
          >
            <HelpCircle className="h-4 w-4" />
            <span className="hidden sm:inline">FAQ</span>
          </button>

          {/* Inline WebP Image Upload */}
          <button
            type="button"
            onClick={() => imageUploadRef.current?.click()}
            disabled={uploadingImage}
            className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs font-medium text-[#4B5563] dark:text-[#D4D4D8] hover:bg-white dark:hover:bg-[#27272A] hover:text-[#111827] dark:hover:text-white cursor-pointer"
            title="Upload & insert WebP image"
          >
            {uploadingImage ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <ImageIcon className="h-4 w-4" />
            )}
            <span className="hidden sm:inline">Image</span>
          </button>
          <input
            ref={imageUploadRef}
            type="file"
            accept="image/*"
            onChange={handleInlineImageUpload}
            className="hidden"
          />

          <button
            type="button"
            onClick={handleInsertLink}
            className="p-1.5 rounded-lg text-[#4B5563] dark:text-[#D4D4D8] hover:bg-white dark:hover:bg-[#27272A] hover:text-[#111827] dark:hover:text-white cursor-pointer"
            title="Link"
          >
            <Link2 className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => execCmd("removeFormat")}
            className="p-1.5 rounded-lg text-[#4B5563] dark:text-[#D4D4D8] hover:bg-white dark:hover:bg-[#27272A] hover:text-[#111827] dark:hover:text-white cursor-pointer"
            title="Clear formatting"
          >
            <Type className="h-4 w-4" />
          </button>

          <span className="h-5 w-px bg-[#E5E7EB] dark:bg-[#27272A] mx-1" />

          <button
            type="button"
            onClick={() => execCmd("undo")}
            className="p-1.5 rounded-lg text-[#4B5563] dark:text-[#D4D4D8] hover:bg-white dark:hover:bg-[#27272A] cursor-pointer"
            title="Undo"
          >
            <Undo2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => execCmd("redo")}
            className="p-1.5 rounded-lg text-[#4B5563] dark:text-[#D4D4D8] hover:bg-white dark:hover:bg-[#27272A] cursor-pointer"
            title="Redo"
          >
            <Redo2 className="h-4 w-4" />
          </button>
        </div>

        {/* Right Controls: Auto-TOC toggle + Edit/Split/Preview */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowToc(!showToc)}
            className={cn(
              "inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer",
              showToc
                ? "bg-[#111827] text-white border-[#111827] dark:bg-white dark:text-[#111827] dark:border-white"
                : "bg-white dark:bg-[#121214] text-[#6B7280] dark:text-[#A1A1AA] border-[#E5E7EB] dark:border-[#27272A]"
            )}
          >
            <ListTree className="h-3.5 w-3.5" />
            <span>Auto TOC ({headings.length})</span>
          </button>

          <div className="inline-flex rounded-lg border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setViewMode("edit")}
              className={cn(
                "px-2 py-1 rounded-md inline-flex items-center gap-1 cursor-pointer",
                viewMode === "edit"
                  ? "bg-[#F3F4F6] dark:bg-[#27272A] font-semibold text-[#111827] dark:text-white"
                  : "text-[#6B7280]"
              )}
            >
              <Edit3 className="h-3 w-3" />
              <span className="hidden md:inline">Write</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("split")}
              className={cn(
                "px-2 py-1 rounded-md inline-flex items-center gap-1 cursor-pointer",
                viewMode === "split"
                  ? "bg-[#F3F4F6] dark:bg-[#27272A] font-semibold text-[#111827] dark:text-white"
                  : "text-[#6B7280]"
              )}
            >
              <Columns className="h-3 w-3" />
              <span className="hidden md:inline">Split</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("preview")}
              className={cn(
                "px-2 py-1 rounded-md inline-flex items-center gap-1 cursor-pointer",
                viewMode === "preview"
                  ? "bg-[#F3F4F6] dark:bg-[#27272A] font-semibold text-[#111827] dark:text-white"
                  : "text-[#6B7280]"
              )}
            >
              <Eye className="h-3 w-3" />
              <span className="hidden md:inline">Preview</span>
            </button>
          </div>
        </div>
      </div>

      {/* =================================================================== */}
      {/* NOTION-STYLE "/" SLASH COMMAND PALETTE                              */}
      {/* =================================================================== */}
      {slashMenu.visible && viewMode !== "preview" && (
        <div
          style={{
            top: `${slashMenu.top}px`,
            left: `${slashMenu.left}px`,
          }}
          onMouseDown={(e) => e.preventDefault()}
          className="absolute z-50 w-64 sm:w-72 rounded-2xl border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#18181B] shadow-2xl overflow-hidden"
        >
          <div className="px-3 py-2 border-b border-[#E5E7EB] dark:border-[#27272A] flex items-center justify-between text-[11px] font-semibold text-[#6B7280] dark:text-[#A1A1AA]">
            <span>Slash Commands</span>
            <span className="font-mono text-[10px]">
              /{slashMenu.query || "..."}
            </span>
          </div>
          {filteredSlashCommands.length === 0 ? (
            <div className="px-3 py-3 text-xs text-[#6B7280] dark:text-[#A1A1AA]">
              No matching block command.
            </div>
          ) : (
            <div className="max-h-64 overflow-y-auto p-1.5 space-y-0.5">
              {filteredSlashCommands.map((item, idx) => {
                const Icon = item.icon;
                const active = idx === slashMenu.selectedIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => executeSlashCommand(item.id)}
                    onMouseEnter={() =>
                      setSlashMenu((prev) => ({ ...prev, selectedIndex: idx }))
                    }
                    className={cn(
                      "w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-left transition-colors cursor-pointer",
                      active
                        ? "bg-[#111827] text-white dark:bg-white dark:text-[#111827]"
                        : "hover:bg-[#F3F4F6] dark:hover:bg-[#27272A] text-[#111827] dark:text-[#F9FAFB]"
                    )}
                  >
                    <span
                      className={cn(
                        "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border text-xs",
                        active
                          ? "border-white/20 bg-white/10 dark:border-black/15 dark:bg-black/10"
                          : "border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#121214]"
                      )}
                    >
                      <Icon className="h-3.5 w-3.5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold truncate">{item.label}</span>
                        <span
                          className={cn(
                            "font-mono text-[10px] shrink-0",
                            active ? "opacity-80" : "text-[#6B7280] dark:text-[#A1A1AA]"
                          )}
                        >
                          {item.cmd}
                        </span>
                      </div>
                      <p
                        className={cn(
                          "text-[11px] truncate",
                          active ? "opacity-80" : "text-[#6B7280] dark:text-[#A1A1AA]"
                        )}
                      >
                        {item.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* =================================================================== */}
      {/* EDITOR WORKSPACE: LIVE AUTO-TOC + CONTENT CANVAS + SPLIT PREVIEW    */}
      {/* =================================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-[#E5E7EB] dark:divide-[#27272A]">
        {/* Live Auto-Generated Table of Contents Sidebar */}
        {showToc && (
          <div className="lg:col-span-3 bg-[#F9FAFB]/60 dark:bg-[#09090B]/40 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#111827] dark:text-[#F9FAFB] flex items-center gap-1.5">
                <ListTree className="h-3.5 w-3.5 text-[#10B981]" />
                Auto Table of Contents
              </span>
              <span className="font-mono text-[11px] text-[#6B7280]">{headings.length}</span>
            </div>

            {headings.length === 0 ? (
              <p className="text-xs text-[#6B7280] dark:text-[#A1A1AA] leading-relaxed">
                Select any text and choose <strong>H1</strong>, <strong>H2</strong>, or <strong>H3</strong> in the popup or toolbar to build the live outline automatically.
              </p>
            ) : (
              <nav className="space-y-1 max-h-[480px] overflow-y-auto">
                {headings.map((h, i) => (
                  <button
                    key={`${h.id}-${i}`}
                    type="button"
                    onClick={() => scrollToEditorHeading(i)}
                    className={cn(
                      "w-full text-left py-1.5 rounded-lg text-xs transition-colors hover:bg-[#F3F4F6] dark:hover:bg-[#18181B] text-[#4B5563] dark:text-[#D4D4D8] hover:text-[#111827] dark:hover:text-white cursor-pointer truncate",
                      h.level === 1 && "px-2 font-bold",
                      h.level === 2 && "pl-4 pr-2 font-medium",
                      h.level === 3 && "pl-6 pr-2 text-[11px] text-[#6B7280]"
                    )}
                  >
                    {h.text}
                  </button>
                ))}
              </nav>
            )}
          </div>
        )}

        {/* Main Editable Rich Canvas */}
        {viewMode !== "preview" && (
          <div
            className={cn(
              "p-6 min-h-[420px] max-h-[65vh] overflow-y-auto",
              viewMode === "split"
                ? showToc
                  ? "lg:col-span-5"
                  : "lg:col-span-6"
                : showToc
                ? "lg:col-span-9"
                : "lg:col-span-12"
            )}
          >
            <div
              ref={editorRef}
              contentEditable
              suppressContentEditableWarning
              onInput={() => {
                syncContent();
                detectSlashCommand();
              }}
              onKeyDown={handleEditorKeyDown}
              onPaste={handleSmartPaste}
              onMouseUp={() => {
                updateSelectionBubble();
                detectSlashCommand();
              }}
              onKeyUp={(e) => {
                updateSelectionBubble();
                if (!["ArrowDown", "ArrowUp", "Enter", "Tab", "Escape"].includes(e.key)) {
                  detectSlashCommand();
                }
              }}
              data-placeholder="Type / for commands (/h1, /h2, /faq, /table), paste directly from Markdown or ChatGPT, or highlight text to format..."
              className="article-prose min-h-[400px] focus:outline-none empty:before:content-[attr(data-placeholder)] empty:before:text-[#9CA3AF]"
            />
          </div>
        )}

        {/* Live Rendered Preview Pane */}
        {(viewMode === "split" || viewMode === "preview") && (
          <div
            className={cn(
              "p-6 bg-[#F9FAFB]/40 dark:bg-[#09090B]/30 min-h-[420px] max-h-[65vh] overflow-y-auto",
              viewMode === "preview"
                ? showToc
                  ? "lg:col-span-9"
                  : "lg:col-span-12"
                : showToc
                ? "lg:col-span-4"
                : "lg:col-span-6"
            )}
          >
            <div className="pb-2 mb-4 border-b border-[#E5E7EB] dark:border-[#27272A] flex items-center justify-between text-[11px] font-semibold text-[#6B7280] dark:text-[#A1A1AA]">
              <span>Live Reader Preview</span>
              <span className="font-mono">{headings.length} sections</span>
            </div>
            <div
              className="article-prose"
              dangerouslySetInnerHTML={{
                __html:
                  processedPreviewHtml ||
                  "<p style='color:#9CA3AF'>Preview appears here as you compose your article.</p>",
              }}
            />
          </div>
        )}
      </div>

      {/* =================================================================== */}
      {/* EDITOR STATUS FOOTER (READ TIME, WORDS, SMART PASTE HINT)           */}
      {/* =================================================================== */}
      <div className="rounded-b-2xl border-t border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#18181B] px-4 py-2 flex flex-wrap items-center justify-between gap-2 text-xs text-[#6B7280] dark:text-[#A1A1AA]">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5 font-medium text-[#111827] dark:text-[#F9FAFB]">
            <Clock className="h-3.5 w-3.5 text-[#10B981]" />
            {readTimeText}
          </span>
          <span className="font-mono text-[11px]">{wordCount} words</span>
          <span className="font-mono text-[11px]">{headings.length} headings</span>
        </div>
        <span className="text-[11px]">
          Tip: Type <code className="font-mono font-semibold text-[#111827] dark:text-white">/h1</code>,{" "}
          <code className="font-mono font-semibold text-[#111827] dark:text-white">/table</code>,{" "}
          <code className="font-mono font-semibold text-[#111827] dark:text-white">/faq</code> or paste Markdown / ChatGPT output directly.
        </span>
      </div>
    </div>
  );
}
