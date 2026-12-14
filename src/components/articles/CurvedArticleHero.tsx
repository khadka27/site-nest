"use client";

import { useState } from "react";
import Link from "next/link";
import { Clock, Calendar, BookOpen, ArrowDown } from "lucide-react";
import { cn } from "@/lib/utils";
import ArticleShareAskAi from "@/components/articles/ArticleShareAskAi";

export interface CurvedHeroArticleItem {
  id: string;
  slug: string;
  title: string;
  description?: string | null;
  category?: string | null;
  readTime: string;
  updatedAtLabel: string;
  imageUrl?: string | null;
  authorName?: string | null;
  authorSlug?: string | null;
}

interface CurvedArticleHeroProps {
  mode: "carousel" | "detail";
  variant?: "curved" | "obsidian-split" | "reversed-split";
  basePath?: "/articles" | "/ingredients";
  ctaLabel?: string;
  items: CurvedHeroArticleItem[];
}

export default function CurvedArticleHero({
  mode,
  variant = "curved",
  basePath = "/articles",
  ctaLabel,
  items,
}: CurvedArticleHeroProps) {
  const slides = items.slice(0, 3);
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);

  const current = slides[activeSlideIndex] || slides[0];
  if (!current) return null;

  const showNumbers = mode === "carousel" && slides.length > 1;
  const activeNumber = activeSlideIndex;
  const displayedDescription = current.description;

  const scrollToBody = () => {
    const el = document.getElementById("article-body");
    if (el) {
      const y = el.getBoundingClientRect().top + window.scrollY - 88;
      window.scrollTo({ top: y, behavior: "smooth" });
    }
  };

  const isDarkVariant = variant === "obsidian-split";
  const isReversed = variant === "reversed-split";

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl sm:rounded-3xl border shadow-xs",
        isDarkVariant
          ? "border-[#27272A] bg-[#111827] text-white"
          : "border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#121214]"
      )}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
        {/* ================================================================ */}
        {/* CONTENT PANEL (LEFT BY DEFAULT, RIGHT ON REVERSED-SPLIT)         */}
        {/* ================================================================ */}
        <div
          className={cn(
            "lg:col-span-6 relative z-10 p-5 sm:p-8 lg:p-12 flex flex-col justify-center space-y-4 sm:space-y-5 order-2",
            isReversed ? "lg:order-2" : "lg:order-1"
          )}
        >
          {/* Metadata Row: Category badge, read time, updated date */}
          <div
            className={cn(
              "flex flex-wrap items-center gap-x-3 gap-y-2 text-xs",
              isDarkVariant ? "text-gray-300" : "text-[#6B7280] dark:text-[#A1A1AA]"
            )}
          >
            {current.category && (
              <span
                className={cn(
                  "px-2.5 py-1 rounded-lg border font-semibold leading-snug max-w-full",
                  isDarkVariant
                    ? "bg-white/10 border-white/15 text-white"
                    : "bg-white dark:bg-[#18181B] border-[#E5E7EB] dark:border-[#27272A] text-[#111827] dark:text-[#F9FAFB]"
                )}
              >
                {current.category}
              </span>
            )}
            <span className="inline-flex items-center gap-1 whitespace-nowrap">
              <Clock className="h-3.5 w-3.5 shrink-0" />
              {current.readTime}
            </span>
            <span className="inline-flex items-center gap-1 whitespace-nowrap">
              <Calendar className="h-3.5 w-3.5 shrink-0" />
              Updated {current.updatedAtLabel}
            </span>
          </div>

          {/* Headline */}
          {mode === "detail" ? (
            <h1
              className={cn(
                "text-2xl sm:text-4xl lg:text-[40px] font-extrabold tracking-tight leading-[1.16]",
                isDarkVariant ? "text-white" : "text-[#111827] dark:text-[#F9FAFB]"
              )}
            >
              {current.title}
            </h1>
          ) : (
            <h2
              className={cn(
                "text-2xl sm:text-3xl lg:text-[38px] font-extrabold tracking-tight leading-[1.16]",
                isDarkVariant ? "text-white" : "text-[#111827] dark:text-[#F9FAFB]"
              )}
            >
              <Link
                href={`${basePath}/${current.slug}`}
                className="hover:underline underline-offset-4 decoration-2"
              >
                {current.title}
              </Link>
            </h2>
          )}

          {/* Description or Active Takeaway */}
          {displayedDescription && (
            <p
              className={cn(
                "text-sm sm:text-[15px] leading-relaxed max-w-xl",
                isDarkVariant ? "text-gray-300" : "text-[#4B5563] dark:text-[#A1A1AA]"
              )}
            >
              {displayedDescription}
            </p>
          )}

          {/* Author Attribution (if assigned) */}
          {current.authorName && (
            <p
              className={cn(
                "text-xs font-medium",
                isDarkVariant ? "text-gray-300" : "text-[#6B7280] dark:text-[#A1A1AA]"
              )}
            >
              Written by{" "}
              {current.authorSlug ? (
                <Link
                  href={`/authors/${current.authorSlug}`}
                  className={cn(
                    "font-semibold underline underline-offset-2",
                    isDarkVariant ? "text-white" : "text-[#111827] dark:text-[#F9FAFB]"
                  )}
                >
                  {current.authorName}
                </Link>
              ) : (
                <span
                  className={cn(
                    "font-semibold",
                    isDarkVariant ? "text-white" : "text-[#111827] dark:text-[#F9FAFB]"
                  )}
                >
                  {current.authorName}
                </span>
              )}
            </p>
          )}

          {/* Pill CTA Button + Numbered Circular Controls */}
          <div className="pt-1 space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              {mode === "carousel" ? (
                <Link
                  href={`${basePath}/${current.slug}`}
                  className={cn(
                    "inline-flex items-center justify-center rounded-full border px-5 py-2 text-xs font-semibold transition-colors",
                    isDarkVariant
                      ? "border-white text-white hover:bg-white hover:text-[#111827]"
                      : "border-[#111827] dark:border-white text-[#111827] dark:text-white hover:bg-[#111827] hover:text-white dark:hover:bg-white dark:hover:text-[#111827]"
                  )}
                >
                  {ctaLabel || "Read More"}
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={scrollToBody}
                  className={cn(
                    "inline-flex items-center justify-center gap-1.5 rounded-full border px-5 py-2 text-xs font-semibold transition-colors cursor-pointer",
                    isDarkVariant
                      ? "border-white text-white hover:bg-white hover:text-[#111827]"
                      : "border-[#111827] dark:border-white text-[#111827] dark:text-white hover:bg-[#111827] hover:text-white dark:hover:bg-white dark:hover:text-[#111827]"
                  )}
                >
                  <span>{ctaLabel || (basePath === "/ingredients" ? "Read Monograph" : "Read Article")}</span>
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {mode === "carousel" && showNumbers && (
              <div className="flex items-center gap-2.5 pt-1">
                {slides.map((_, idx) => {
                  const isActive = idx === activeNumber;
                  return (
                    <button
                      key={idx}
                      type="button"
                      aria-label={`Featured article ${idx + 1}`}
                      onClick={() => setActiveSlideIndex(idx)}
                      className={cn(
                        "h-8 w-8 rounded-full border text-xs font-bold inline-flex items-center justify-center transition-all cursor-pointer",
                        isActive
                          ? isDarkVariant
                            ? "border-[#10B981] text-white bg-white/10 ring-1 ring-[#10B981]/40"
                            : "border-[#F97316] text-[#111827] dark:text-white bg-white dark:bg-[#18181B] shadow-xs ring-1 ring-[#F97316]/30"
                          : isDarkVariant
                          ? "border-white/30 text-gray-300 hover:border-white"
                          : "border-[#111827]/70 dark:border-[#3F3F46] text-[#4B5563] dark:text-[#A1A1AA] hover:border-[#111827] dark:hover:border-white"
                      )}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>
            )}

            {mode === "detail" && (
              <div className="pt-1">
                <ArticleShareAskAi
                  title={current.title}
                  slug={current.slug}
                  basePath={basePath}
                  category={current.category}
                  description={current.description}
                  darkSurface={isDarkVariant}
                />
              </div>
            )}
          </div>
        </div>

        {/* ================================================================ */}
        {/* IMAGE PANEL (RIGHT BY DEFAULT, LEFT ON REVERSED-SPLIT)           */}
        {/* ================================================================ */}
        <div
          className={cn(
            "lg:col-span-6 relative order-1 min-h-[220px] sm:min-h-[280px] lg:min-h-[380px] overflow-hidden",
            isReversed ? "lg:order-1" : "lg:order-2",
            isDarkVariant ? "bg-[#09090B]" : "bg-[#E5E7EB] dark:bg-[#18181B]"
          )}
        >
          {current.imageUrl ? (
            <img
              src={current.imageUrl}
              alt={current.title}
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : (
            <div
              className={cn(
                "absolute inset-0 flex items-center justify-center",
                isDarkVariant
                  ? "bg-gradient-to-br from-[#18181B] to-[#09090B] text-gray-500"
                  : "bg-gradient-to-br from-[#F3F4F6] to-[#E5E7EB] dark:from-[#18181B] dark:to-[#09090B] text-[#9CA3AF]"
              )}
            >
              <BookOpen className="h-14 w-14 opacity-40" />
            </div>
          )}

          {/* Desktop Seam Mask: Curved (default / obsidian-split) or Right-Edge Curve (reversed-split) */}
          {!isReversed ? (
            <>
              <svg
                aria-hidden="true"
                viewBox="0 0 100 400"
                preserveAspectRatio="none"
                className={cn(
                  "hidden lg:block pointer-events-none absolute inset-y-0 -left-px h-full w-24",
                  isDarkVariant ? "text-[#111827]" : "text-[#F9FAFB] dark:text-[#121214]"
                )}
              >
                <path d="M 0 0 L 82 0 Q 6 200 82 400 L 0 400 Z" fill="currentColor" />
                <path
                  d="M 82 0 Q 6 200 82 400"
                  fill="none"
                  stroke={isDarkVariant ? "rgba(255,255,255,0.18)" : "rgba(17, 24, 39, 0.22)"}
                  strokeWidth="1.5"
                  className={!isDarkVariant ? "dark:stroke-white/15" : ""}
                />
              </svg>

              {/* Editorial Bezier Control Accent (dot - line - square - dot) */}
              <div
                aria-hidden="true"
                className="hidden lg:flex pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 flex-col items-center z-10"
              >
                <span
                  className={cn(
                    "h-2.5 w-2.5 rounded-full",
                    isDarkVariant ? "bg-white" : "bg-[#111827] dark:bg-white"
                  )}
                />
                <div
                  className={cn(
                    "relative w-px h-28 flex items-center justify-center",
                    isDarkVariant ? "bg-white/60" : "bg-[#111827]/70 dark:bg-white/60"
                  )}
                >
                  <span
                    className={cn(
                      "h-2.5 w-2.5 shrink-0",
                      isDarkVariant ? "bg-white" : "bg-[#111827] dark:bg-white"
                    )}
                  />
                </div>
                <span
                  className={cn(
                    "h-2.5 w-2.5 rounded-full",
                    isDarkVariant ? "bg-white" : "bg-[#111827] dark:bg-white"
                  )}
                />
              </div>
            </>
          ) : (
            <svg
              aria-hidden="true"
              viewBox="0 0 100 400"
              preserveAspectRatio="none"
              className="hidden lg:block pointer-events-none absolute inset-y-0 -right-px h-full w-20 text-[#F9FAFB] dark:text-[#121214]"
            >
              <path d="M 100 0 L 22 0 Q 86 200 22 400 L 100 400 Z" fill="currentColor" />
            </svg>
          )}

          {/* Mobile Bottom Soft Curve Transition into Content Card */}
          <svg
            aria-hidden="true"
            viewBox="0 0 400 36"
            preserveAspectRatio="none"
            className={cn(
              "lg:hidden pointer-events-none absolute -bottom-px left-0 w-full h-8",
              isDarkVariant ? "text-[#111827]" : "text-[#F9FAFB] dark:text-[#121214]"
            )}
          >
            <path d="M 0 36 L 0 8 Q 200 34 400 8 L 400 36 Z" fill="currentColor" />
          </svg>
        </div>
      </div>
    </div>
  );
}
