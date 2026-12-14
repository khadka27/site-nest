"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Save,
  ArrowLeft,
  Image as ImageIcon,
  Plus,
  Trash2,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  LayoutTemplate,
  ListChecks,
  Globe,
  Clock,
  Calendar,
} from "lucide-react";
import ArticleRichEditor from "@/components/admin/ArticleRichEditor";
import CustomSelect from "@/components/ui/CustomSelect";
import {
  HERO_STYLE_OPTIONS,
  estimateReadTime,
  type HeroStyle,
  type ArticleKeyPoint,
} from "@/lib/articles";
import { slugify, formatDate, cn } from "@/lib/utils";

export interface ArticleFormData {
  id?: string;
  title: string;
  slug: string;
  description: string;
  content: string;
  heroStyle: HeroStyle;
  heroImage: string;
  coverImage: string;
  keyPoints: ArticleKeyPoint[];
  category: string;
  published: boolean;
  authorProfileId?: string;
  updatedAt?: string;
}

export interface AuthorOption {
  id: string;
  name: string;
  expertise?: string | null;
}

interface ArticleCmsFormProps {
  initialData?: ArticleFormData;
  authors?: AuthorOption[];
  mode: "create" | "edit";
  entityType?: "article" | "ingredient";
}

const DEFAULT_HTML = `<h2>Clinical Overview & Bioavailability</h2>
<p>Highlight any phrase in this editor to reveal the floating popup toolbar - change text into <strong>Headings (H1–H3)</strong>, apply <strong>Bold</strong> or <em>Italic</em>, or adjust font family and size.</p>
<h3>Standardized Extraction Metrics</h3>
<p>Use the Table tool above to insert structured specification matrices or clinical trial dosing schedules.</p>
<table>
  <thead>
    <tr>
      <th>Parameter</th>
      <th>Standard Assay</th>
      <th>Verification Method</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Active Purity</td>
      <td>99.4% Standardized</td>
      <td>HPLC Chromatography</td>
    </tr>
    <tr>
      <td>Heavy Metals</td>
      <td>&lt; 0.1 ppm</td>
      <td>ICP-MS Lab Screen</td>
    </tr>
  </tbody>
</table>
<h2>Practical Dosing & Synergy</h2>
<p>Every heading automatically updates the Notion-style floating Table of Contents on desktop and mobile screens.</p>`;

export default function ArticleCmsForm({
  initialData,
  authors = [],
  mode,
  entityType = "article",
}: ArticleCmsFormProps) {
  const isIngredient = entityType === "ingredient";
  const apiBase = isIngredient ? "/api/cms/ingredients" : "/api/cms/articles";
  const adminBase = isIngredient ? "/admin/ingredients" : "/admin/articles";
  const publicPrefix = isIngredient ? "/ingredients/" : "/articles/";

  const router = useRouter();
  const coverInputRef = useRef<HTMLInputElement>(null);
  const heroInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState(initialData?.title || "");
  const [slug, setSlug] = useState(initialData?.slug || "");
  const [slugEdited, setSlugEdited] = useState(Boolean(initialData?.slug));
  const [description, setDescription] = useState(initialData?.description || "");
  const [category, setCategory] = useState(
    initialData?.category || (isIngredient ? "Active Botanicals" : "Botanical Research")
  );
  const [heroStyle, setHeroStyle] = useState<HeroStyle>(
    initialData?.heroStyle || "editorial-split"
  );
  const [coverImage, setCoverImage] = useState(initialData?.coverImage || "");
  const [heroImage, setHeroImage] = useState(initialData?.heroImage || "");
  const [lastUpdated, setLastUpdated] = useState(initialData?.updatedAt || "");
  const [keyPoints, setKeyPoints] = useState<ArticleKeyPoint[]>(
    initialData?.keyPoints && initialData.keyPoints.length > 0
      ? initialData.keyPoints
      : [{ title: "Clinically Standardized", detail: "Third-party assayed for active phytochemical potency." }]
  );
  const [content, setContent] = useState(
    initialData?.content !== undefined ? initialData.content : DEFAULT_HTML
  );
  const [published, setPublished] = useState(initialData?.published ?? true);
  const [authorProfileId, setAuthorProfileId] = useState(
    initialData?.authorProfileId || authors[0]?.id || ""
  );

  const [uploadingField, setUploadingField] = useState<"cover" | "hero" | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [slugStatus, setSlugStatus] = useState<"idle" | "checking" | "available" | "taken">("idle");
  const [suggestedSlug, setSuggestedSlug] = useState<string | null>(null);

  // Real-time debounced duplicate slug check
  useEffect(() => {
    const trimmed = slug.trim();
    if (!trimmed) {
      setSlugStatus("idle");
      setSuggestedSlug(null);
      return;
    }

    const controller = new AbortController();
    setSlugStatus("checking");

    const timer = setTimeout(async () => {
      try {
        const params = new URLSearchParams({ slug: trimmed });
        if (mode === "edit" && initialData?.id) {
          params.set("excludeId", initialData.id);
        }
        const res = await fetch(`${apiBase}/check-slug?${params.toString()}`, {
          signal: controller.signal,
        });
        const data = await res.json();
        if (data.available) {
          setSlugStatus("available");
          setSuggestedSlug(null);
        } else {
          setSlugStatus("taken");
          setSuggestedSlug(data.suggestedSlug || null);
        }
      } catch (err: unknown) {
        if ((err as { name?: string })?.name !== "AbortError") {
          setSlugStatus("idle");
        }
      }
    }, 280);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [slug, mode, initialData?.id, apiBase]);

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!slugEdited) {
      setSlug(slugify(val));
    }
  };

  const handleImageUpload = async (
    file: File,
    target: "cover" | "hero"
  ) => {
    setUploadingField(target);
    setError(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/cms/media", { method: "POST", body: formData });
      const data = await res.json();
      if (res.ok && data.media?.url) {
        if (target === "cover") setCoverImage(data.media.url);
        else setHeroImage(data.media.url);
      } else {
        setError(data.error || "Image upload failed");
      }
    } catch {
      setError("Error uploading image");
    } finally {
      setUploadingField(null);
    }
  };

  const addKeyPoint = () => {
    setKeyPoints((prev) => [...prev, { title: "", detail: "" }]);
  };

  const updateKeyPoint = (
    idx: number,
    field: "title" | "detail",
    val: string
  ) => {
    setKeyPoints((prev) =>
      prev.map((kp, i) => (i === idx ? { ...kp, [field]: val } : kp))
    );
  };

  const removeKeyPoint = (idx: number) => {
    setKeyPoints((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (slugStatus === "taken") {
      setError(`Slug "${slug}" is already in use. Choose a unique slug before saving.`);
      return;
    }
    setSaving(true);
    setError(null);
    setSuccess(null);

    const cleanedKeyPoints = keyPoints.filter(
      (kp) => kp.title.trim() || kp.detail.trim()
    );

    const payload = {
      title,
      slug,
      description,
      category,
      heroStyle,
      coverImage,
      heroImage,
      keyPoints: cleanedKeyPoints,
      content,
      published,
      authorProfileId: authorProfileId || null,
    };

    try {
      const url =
        mode === "create"
          ? apiBase
          : `${apiBase}/${initialData?.id}`;
      const method = mode === "create" ? "POST" : "PATCH";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      const savedEntity = isIngredient ? data.ingredient : data.article;
      if (!res.ok) {
        throw new Error(
          data.error || `Failed to save ${isIngredient ? "ingredient" : "article"}`
        );
      }

      setSuccess(
        mode === "create"
          ? `${isIngredient ? "Ingredient" : "Article"} created and saved!`
          : `${isIngredient ? "Ingredient" : "Article"} changes saved!`
      );

      if (mode === "create" && savedEntity?.id) {
        router.push(`${adminBase}/${savedEntity.id}`);
        router.refresh();
      } else {
        if (savedEntity?.updatedAt) {
          setLastUpdated(savedEntity.updatedAt);
        }
        router.refresh();
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8 max-w-7xl pb-12">
      {/* Sticky Top Action Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E5E7EB] dark:border-[#27272A]">
        <div>
          <Link
            href={adminBase}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6B7280] dark:text-[#A1A1AA] hover:text-[#111827] dark:hover:text-white mb-1.5"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {isIngredient ? "Back to ingredients" : "Back to articles"}
          </Link>
          <h1 className="text-2xl font-bold tracking-tight text-[#111827] dark:text-[#F9FAFB]">
            {mode === "create"
              ? isIngredient
                ? "Create Ingredient Monograph"
                : "Create Research Article"
              : `Edit: ${title || (isIngredient ? "Ingredient" : "Article")}`}
          </h1>
          <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-[#6B7280] dark:text-[#A1A1AA]">
            <span className="inline-flex items-center gap-1.5 font-medium text-[#111827] dark:text-[#F9FAFB]">
              <Clock className="h-3.5 w-3.5 text-[#10B981]" />
              {estimateReadTime(content)}
            </span>
            {lastUpdated && (
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5" />
                Updated {formatDate(lastUpdated)}
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Publish status switch */}
          <button
            type="button"
            onClick={() => setPublished(!published)}
            className={cn(
              "inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold border transition-all cursor-pointer",
              published
                ? "bg-[#ECFDF5] dark:bg-[#10B981]/10 text-[#059669] dark:text-[#10B981] border-[#10B981]/30"
                : "bg-[#F3F4F6] dark:bg-[#18181B] text-[#6B7280] dark:text-[#A1A1AA] border-[#E5E7EB] dark:border-[#27272A]"
            )}
          >
            <span
              className={cn(
                "h-2 w-2 rounded-full",
                published ? "bg-[#10B981]" : "bg-[#9CA3AF]"
              )}
            />
            {published ? "Published" : "Draft"}
          </button>

          <button
            type="submit"
            disabled={saving || slugStatus === "taken"}
            className="inline-flex items-center gap-2 rounded-full bg-[#111827] hover:bg-[#1F2937] dark:bg-white dark:hover:bg-[#E5E7EB] px-6 py-2.5 text-xs font-semibold text-white dark:text-[#111827] shadow-xs transition-all disabled:opacity-50 cursor-pointer"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            {mode === "create"
              ? isIngredient
                ? "Publish ingredient"
                : "Publish article"
              : "Save changes"}
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-[#EF4444]/30 bg-[#FEF2F2] dark:bg-[#EF4444]/10 p-4 text-xs font-medium text-[#DC2626] dark:text-[#F87171] flex items-center gap-2">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="rounded-xl border border-[#10B981]/30 bg-[#ECFDF5] dark:bg-[#10B981]/10 p-4 text-xs font-medium text-[#059669] dark:text-[#10B981] flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {/* =================================================================== */}
      {/* 1. CORE METADATA: TITLE, SLUG, CATEGORY, DESCRIPTION                */}
      {/* =================================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-2xl border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] p-6 space-y-5 shadow-xs">
          <h2 className="text-sm font-bold text-[#111827] dark:text-[#F9FAFB]">
            {isIngredient ? "Ingredient Identity & Summary" : "Article Identity & Summary"}
          </h2>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#111827] dark:text-[#F9FAFB]">
              {isIngredient ? "Ingredient name *" : "Article title *"}
            </label>
            <input
              type="text"
              required
              placeholder={
                isIngredient
                  ? "e.g. Magnesium Bisglycinate Chelate"
                  : "e.g. Bioavailability of Liposomal Magnesium Glycinate"
              }
              value={title}
              onChange={(e) => handleTitleChange(e.target.value)}
              className="w-full rounded-xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#18181B] px-3.5 py-2.5 text-sm font-semibold text-[#111827] dark:text-[#F9FAFB] placeholder-[#9CA3AF] focus:border-[#111827] dark:focus:border-white focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#111827] dark:text-[#F9FAFB]">
                URL slug *
              </label>
              <div
                className={cn(
                  "flex rounded-xl border bg-[#F9FAFB] dark:bg-[#18181B] overflow-hidden",
                  slugStatus === "taken"
                    ? "border-[#EF4444]"
                    : slugStatus === "available"
                    ? "border-[#10B981]/60"
                    : "border-[#E5E7EB] dark:border-[#27272A]"
                )}
              >
                <span className="flex items-center px-3 bg-[#F3F4F6] dark:bg-[#27272A] text-xs font-mono text-[#6B7280] dark:text-[#A1A1AA] border-r border-[#E5E7EB] dark:border-[#27272A]">
                  {publicPrefix}
                </span>
                <input
                  type="text"
                  required
                  placeholder="liposomal-magnesium"
                  value={slug}
                  onChange={(e) => {
                    setSlugEdited(true);
                    setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"));
                  }}
                  className="flex-1 min-w-0 bg-transparent px-3 py-2 text-xs font-mono text-[#111827] dark:text-[#F9FAFB] focus:outline-none"
                />
              </div>
              {slugStatus === "checking" && (
                <p className="text-[11px] text-[#6B7280] dark:text-[#A1A1AA] flex items-center gap-1">
                  <Loader2 className="h-3 w-3 animate-spin" />
                  Checking availability...
                </p>
              )}
              {slugStatus === "available" && (
                <p className="text-[11px] text-[#059669] dark:text-[#10B981] flex items-center gap-1 font-medium">
                  <CheckCircle2 className="h-3 w-3" />
                  Slug is unique and available
                </p>
              )}
              {slugStatus === "taken" && (
                <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#DC2626] dark:text-[#F87171]">
                  <span className="inline-flex items-center gap-1 font-medium">
                    <AlertCircle className="h-3 w-3 shrink-0" />
                    Already used
                  </span>
                  {suggestedSlug && (
                    <button
                      type="button"
                      onClick={() => {
                        setSlugEdited(true);
                        setSlug(suggestedSlug);
                      }}
                      className="underline font-mono font-semibold text-[#111827] dark:text-white cursor-pointer"
                    >
                      Use {suggestedSlug}
                    </button>
                  )}
                </div>
              )}
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#111827] dark:text-[#F9FAFB]">
                Topic / category
              </label>
              <input
                type="text"
                placeholder="e.g. Botanical Research"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#18181B] px-3.5 py-2 text-sm text-[#111827] dark:text-[#F9FAFB] focus:border-[#111827] dark:focus:border-white focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-[#111827] dark:text-[#F9FAFB]">
                Attributed Author (Person JSON-LD)
              </label>
              <Link
                href="/admin/authors/new"
                className="text-[11px] font-semibold text-[#6B7280] hover:text-[#111827] dark:text-[#A1A1AA] dark:hover:text-white underline underline-offset-2"
              >
                + Add author
              </Link>
            </div>
            <CustomSelect
              value={authorProfileId}
              onChange={setAuthorProfileId}
              placeholder="Select author profile..."
              options={[
                { value: "", label: "Editorial Team (Default)" },
                ...authors.map((a) => ({
                  value: a.id,
                  label: a.expertise ? `${a.name} - ${a.expertise}` : a.name,
                })),
              ]}
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#111827] dark:text-[#F9FAFB]">
              Summary description
            </label>
            <textarea
              rows={3}
              placeholder="Concise abstract shown on the article hero and research directory cards..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#18181B] px-3.5 py-2.5 text-sm text-[#111827] dark:text-[#F9FAFB] placeholder-[#9CA3AF] focus:border-[#111827] dark:focus:border-white focus:outline-none"
            />
          </div>
        </div>

        {/* =================================================================== */}
        {/* 2. HERO STYLE PICKER + COVER & HERO IMAGES                          */}
        {/* =================================================================== */}
        <div className="lg:col-span-5 rounded-2xl border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] p-6 space-y-5 shadow-xs">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#111827] dark:text-[#F9FAFB] flex items-center gap-2">
              <LayoutTemplate className="h-4 w-4 text-[#6B7280]" />
              Hero Layout & Imagery
            </h2>
            <span className="text-[11px] font-mono text-[#059669] dark:text-[#10B981]">
              Auto WebP
            </span>
          </div>

          {/* 4 Hero Section Layout Options with Visual Sample Previews */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {HERO_STYLE_OPTIONS.map((opt) => {
              const active = heroStyle === opt.id;
              const previewImg = heroImage || coverImage;
              const sampleTitle = title.trim() || "Clinical Guide Title";

              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setHeroStyle(opt.id)}
                  className={cn(
                    "p-2.5 rounded-2xl border text-left transition-all cursor-pointer flex flex-col gap-2.5",
                    active
                      ? "border-[#111827] dark:border-white bg-[#F3F4F6] dark:bg-[#18181B] ring-1 ring-[#111827]/15 dark:ring-white/15"
                      : "border-[#E5E7EB] dark:border-[#27272A] hover:border-[#D1D5DB] dark:hover:border-[#3F3F46]"
                  )}
                >
                  {/* Mini Live Hero Sample Card */}
                  <div
                    className={cn(
                      "w-full h-24 rounded-xl border overflow-hidden relative",
                      opt.id === "full-bleed-overlay"
                        ? "bg-[#111827] border-[#27272A]"
                        : "bg-white dark:bg-[#121214] border-[#E5E7EB] dark:border-[#27272A]"
                    )}
                  >
                    {opt.id === "minimal-centered" ? (
                      <div className="h-full flex flex-col justify-between p-2 text-center">
                        <div className="space-y-1">
                          <span className="inline-block h-1.5 w-10 rounded-full bg-[#E5E7EB] dark:bg-[#27272A]" />
                          <p className="text-[9px] font-bold text-[#111827] dark:text-[#F9FAFB] truncate px-2">
                            {sampleTitle}
                          </p>
                        </div>
                        <div className="h-11 w-full rounded-lg overflow-hidden bg-[#F3F4F6] dark:bg-[#18181B] border border-[#E5E7EB] dark:border-[#27272A]">
                          {previewImg ? (
                            <img src={previewImg} alt="" className="h-full w-full object-cover" />
                          ) : (
                            <div className="h-full w-full bg-gradient-to-r from-[#E5E7EB] to-[#D1D5DB] dark:from-[#27272A] dark:to-[#18181B]" />
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="grid grid-cols-12 h-full">
                        {/* Mini Image Half */}
                        <div
                          className={cn(
                            "col-span-6 relative overflow-hidden",
                            opt.id === "journal-card" ? "order-1" : "order-2",
                            opt.id === "full-bleed-overlay"
                              ? "bg-[#09090B]"
                              : "bg-[#E5E7EB] dark:bg-[#18181B]"
                          )}
                        >
                          {previewImg ? (
                            <img src={previewImg} alt="" className="h-full w-full object-cover" />
                          ) : (
                            <div className="h-full w-full bg-gradient-to-br from-[#D1D5DB] to-[#9CA3AF] dark:from-[#27272A] dark:to-[#18181B]" />
                          )}
                          {/* Curved mini mask */}
                          {opt.id === "journal-card" ? (
                            <svg
                              viewBox="0 0 40 100"
                              preserveAspectRatio="none"
                              className="pointer-events-none absolute inset-y-0 -right-px h-full w-4 text-white dark:text-[#121214]"
                            >
                              <path d="M 40 0 L 10 0 Q 34 50 10 100 L 40 100 Z" fill="currentColor" />
                            </svg>
                          ) : (
                            <svg
                              viewBox="0 0 40 100"
                              preserveAspectRatio="none"
                              className={cn(
                                "pointer-events-none absolute inset-y-0 -left-px h-full w-4",
                                opt.id === "full-bleed-overlay"
                                  ? "text-[#111827]"
                                  : "text-white dark:text-[#121214]"
                              )}
                            >
                              <path d="M 0 0 L 32 0 Q 4 50 32 100 L 0 100 Z" fill="currentColor" />
                            </svg>
                          )}
                        </div>

                        {/* Mini Content Half */}
                        <div
                          className={cn(
                            "col-span-6 p-2 flex flex-col justify-between",
                            opt.id === "journal-card" ? "order-2" : "order-1"
                          )}
                        >
                          <div className="space-y-1">
                            <span
                              className={cn(
                                "inline-block h-1.5 w-8 rounded-full",
                                opt.id === "full-bleed-overlay"
                                  ? "bg-[#10B981]/80"
                                  : "bg-[#E5E7EB] dark:bg-[#27272A]"
                              )}
                            />
                            <p
                              className={cn(
                                "text-[9px] font-bold leading-tight line-clamp-2",
                                opt.id === "full-bleed-overlay"
                                  ? "text-white"
                                  : "text-[#111827] dark:text-[#F9FAFB]"
                              )}
                            >
                              {sampleTitle}
                            </p>
                            <span
                              className={cn(
                                "block h-1 w-14 rounded-full",
                                opt.id === "full-bleed-overlay"
                                  ? "bg-white/25"
                                  : "bg-[#E5E7EB] dark:bg-[#27272A]"
                              )}
                            />
                          </div>
                          <div className="flex items-center gap-1">
                            <span
                              className={cn(
                                "px-1.5 py-0.5 rounded-full border text-[7px] font-semibold",
                                opt.id === "full-bleed-overlay"
                                  ? "border-white/50 text-white"
                                  : "border-[#111827]/70 dark:border-white/40 text-[#111827] dark:text-white"
                              )}
                            >
                              Read
                            </span>
                            <span className="h-2.5 w-2.5 rounded-full border border-[#F97316]" />
                            <span className="h-2.5 w-2.5 rounded-full border border-[#9CA3AF]/60" />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Card Label & Full Description */}
                  <div className="px-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-bold text-[#111827] dark:text-[#F9FAFB]">
                        {opt.name}
                      </p>
                      {active && (
                        <span className="h-2 w-2 rounded-full bg-[#10B981] shrink-0" />
                      )}
                    </div>
                    <p className="text-[11px] text-[#6B7280] dark:text-[#A1A1AA] mt-0.5 leading-snug">
                      {opt.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Featured Image (Cards) & Hero Image (Hero Sections) Uploads */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            {/* Featured Image */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#111827] dark:text-[#F9FAFB]">
                Featured image (cards)
              </label>
              <div
                onClick={() => coverInputRef.current?.click()}
                className="relative aspect-[16/10] rounded-xl border border-dashed border-[#D1D5DB] dark:border-[#3F3F46] bg-[#F9FAFB] dark:bg-[#18181B] overflow-hidden flex flex-col items-center justify-center cursor-pointer hover:border-[#111827] dark:hover:border-white transition-colors"
              >
                <input
                  ref={coverInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleImageUpload(f, "cover");
                  }}
                />
                {uploadingField === "cover" ? (
                  <Loader2 className="h-5 w-5 animate-spin text-[#111827] dark:text-white" />
                ) : coverImage ? (
                  <img
                    src={coverImage}
                    alt="Featured card image preview"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="text-center p-2">
                    <ImageIcon className="h-5 w-5 text-[#9CA3AF] mx-auto mb-1" />
                    <span className="text-[11px] font-medium text-[#6B7280] dark:text-[#A1A1AA]">
                      Upload featured
                    </span>
                  </div>
                )}
              </div>
              {coverImage && (
                <button
                  type="button"
                  onClick={() => setCoverImage("")}
                  className="text-[11px] text-[#EF4444] hover:underline cursor-pointer"
                >
                  Remove featured
                </button>
              )}
            </div>

            {/* Hero Image */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#111827] dark:text-[#F9FAFB]">
                Hero image (article hero)
              </label>
              <div
                onClick={() => heroInputRef.current?.click()}
                className="relative aspect-[16/10] rounded-xl border border-dashed border-[#D1D5DB] dark:border-[#3F3F46] bg-[#F9FAFB] dark:bg-[#18181B] overflow-hidden flex flex-col items-center justify-center cursor-pointer hover:border-[#111827] dark:hover:border-white transition-colors"
              >
                <input
                  ref={heroInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleImageUpload(f, "hero");
                  }}
                />
                {uploadingField === "hero" ? (
                  <Loader2 className="h-5 w-5 animate-spin text-[#111827] dark:text-white" />
                ) : heroImage ? (
                  <img
                    src={heroImage}
                    alt="Hero image preview"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="text-center p-2">
                    <ImageIcon className="h-5 w-5 text-[#9CA3AF] mx-auto mb-1" />
                    <span className="text-[11px] font-medium text-[#6B7280] dark:text-[#A1A1AA]">
                      Upload hero
                    </span>
                  </div>
                )}
              </div>
              {heroImage && (
                <button
                  type="button"
                  onClick={() => setHeroImage("")}
                  className="text-[11px] text-[#EF4444] hover:underline cursor-pointer"
                >
                  Remove hero
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* =================================================================== */}
      {/* 3. KEY POINTS / TAKEAWAYS BUILDER                                   */}
      {/* =================================================================== */}
      <div className="rounded-2xl border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] p-6 space-y-4 shadow-xs">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-bold text-[#111827] dark:text-[#F9FAFB] flex items-center gap-2">
              <ListChecks className="h-4 w-4 text-[#10B981]" />
              Key Takeaways & Clinical Highlights
            </h2>
            <p className="text-xs text-[#6B7280] dark:text-[#A1A1AA] mt-0.5">
              Displayed cleanly as structured summary points at the top of the article.
            </p>
          </div>
          <button
            type="button"
            onClick={addKeyPoint}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#18181B] px-3.5 py-1.5 text-xs font-semibold text-[#111827] dark:text-[#F9FAFB] hover:bg-[#F3F4F6] dark:hover:bg-[#27272A] cursor-pointer shrink-0"
          >
            <Plus className="h-3.5 w-3.5" />
            Add key point
          </button>
        </div>

        <div className="space-y-3">
          {keyPoints.map((kp, idx) => (
            <div
              key={idx}
              className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-start bg-[#F9FAFB] dark:bg-[#18181B] border border-[#E5E7EB] dark:border-[#27272A] rounded-xl p-3"
            >
              <div className="sm:col-span-4">
                <input
                  type="text"
                  placeholder="Point title (e.g. High Absorption)"
                  value={kp.title}
                  onChange={(e) => updateKeyPoint(idx, "title", e.target.value)}
                  className="w-full rounded-lg border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] px-3 py-2 text-xs font-semibold text-[#111827] dark:text-[#F9FAFB] focus:outline-none"
                />
              </div>
              <div className="sm:col-span-7">
                <input
                  type="text"
                  placeholder="Supporting clinical summary..."
                  value={kp.detail}
                  onChange={(e) => updateKeyPoint(idx, "detail", e.target.value)}
                  className="w-full rounded-lg border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] px-3 py-2 text-xs text-[#111827] dark:text-[#F9FAFB] focus:outline-none"
                />
              </div>
              <div className="sm:col-span-1 flex justify-end">
                <button
                  type="button"
                  onClick={() => removeKeyPoint(idx)}
                  className="p-2 rounded-lg text-[#6B7280] hover:text-[#EF4444] cursor-pointer"
                  title="Remove key point"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* =================================================================== */}
      {/* 4. CUSTOM RICH-TEXT CMS EDITOR WITH SELECTION POPUP & AUTO TOC      */}
      {/* =================================================================== */}
      <div className="space-y-2">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-[#111827] dark:text-[#F9FAFB]">
              {isIngredient
                ? "Ingredient Monograph Body & Auto Table of Contents"
                : "Article Body & Auto Table of Contents"}
            </h2>
            <p className="text-xs text-[#6B7280] dark:text-[#A1A1AA]">
              Type <span className="font-mono font-semibold text-[#111827] dark:text-[#F9FAFB]">/</span> for block commands (/h1, /h2, /table, /faq), paste directly from Markdown or ChatGPT (auto-formats tables & FAQs), or select text for the floating popup.
            </p>
          </div>
          {slug && (
            <span className="inline-flex items-center gap-1.5 text-xs font-mono text-[#6B7280] dark:text-[#A1A1AA]">
              <Globe className="h-3.5 w-3.5 text-[#10B981]" />
              {publicPrefix}{slug}
            </span>
          )}
        </div>

        <ArticleRichEditor value={content} onChange={setContent} />
      </div>
    </form>
  );
}
