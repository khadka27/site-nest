"use client";

import { useState, useEffect } from "react";
import { ListTree, X, ArrowUp, Pin, PinOff } from "lucide-react";
import type { ArticleHeading } from "@/lib/articles";
import { cn } from "@/lib/utils";

interface NotionFloatingTocProps {
  headings: ArticleHeading[];
}

export default function NotionFloatingToc({ headings }: NotionFloatingTocProps) {
  const [activeId, setActiveId] = useState<string>(headings[0]?.id || "");
  const [progress, setProgress] = useState<number>(0);
  const [isHovered, setIsHovered] = useState<boolean>(false);
  const [isPinned, setIsPinned] = useState<boolean>(true);
  const [mobileOpen, setMobileOpen] = useState<boolean>(false);
  const [showMobilePill, setShowMobilePill] = useState<boolean>(false);

  useEffect(() => {
    if (headings.length === 0) return;

    const handleScroll = () => {
      const scrollTop = window.scrollY;
      setShowMobilePill(scrollTop > 140);
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight > 0) {
        setProgress(Math.min(100, Math.max(0, Math.round((scrollTop / docHeight) * 100))));
      }

      // Determine active heading based on scroll position
      let current = headings[0].id;
      for (const h of headings) {
        const el = document.getElementById(h.id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= 140) {
            current = h.id;
          }
        }
      }
      setActiveId(current);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, [headings]);

  const scrollToHeading = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      const y = el.getBoundingClientRect().top + window.scrollY - 96;
      window.scrollTo({ top: y, behavior: "smooth" });
      setActiveId(id);
      setMobileOpen(false);
    }
  };

  if (headings.length === 0) return null;

  return (
    <>
      {/* ============================================================ */}
      {/* DESKTOP NOTION-STYLE FLOATING TOC                            */}
      {/* ============================================================ */}
      <aside
        className="hidden lg:block sticky top-24 self-start w-64 shrink-0"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* Minimal Notion Indicator Rail (visible when collapsed) */}
        {!isPinned && !isHovered && (
          <div className="flex flex-col items-end gap-2.5 py-3 pr-2 cursor-pointer">
            {headings.map((h) => {
              const isActive = h.id === activeId;
              const widthClass =
                h.level === 1 ? "w-6" : h.level === 2 ? "w-4" : "w-2.5";
              return (
                <button
                  key={`rail-${h.id}`}
                  type="button"
                  onClick={() => scrollToHeading(h.id)}
                  title={h.text}
                  className={cn(
                    "h-[3px] rounded-full transition-all duration-200",
                    widthClass,
                    isActive
                      ? "bg-[#111827] dark:bg-white w-7"
                      : "bg-[#D1D5DB] dark:bg-[#3F3F46] hover:bg-[#9CA3AF]"
                  )}
                />
              );
            })}
          </div>
        )}

        {/* Expanded Notion Floating Card */}
        {(isPinned || isHovered) && (
          <div className="rounded-2xl border border-[#E5E7EB] dark:border-[#27272A] bg-white/95 dark:bg-[#121214]/95 backdrop-blur-md p-4 shadow-sm transition-all">
            <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-[#E5E7EB] dark:border-[#27272A]">
              <div className="flex items-center gap-2 text-xs font-bold text-[#111827] dark:text-[#F9FAFB]">
                <ListTree className="h-3.5 w-3.5 text-[#6B7280]" />
                <span>On this page</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[11px] text-[#6B7280] dark:text-[#A1A1AA]">
                  {progress}%
                </span>
                <button
                  type="button"
                  onClick={() => setIsPinned(!isPinned)}
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold border transition-colors cursor-pointer",
                    isPinned
                      ? "bg-[#F3F4F6] dark:bg-[#27272A] border-[#E5E7EB] dark:border-[#3F3F46] text-[#111827] dark:text-white"
                      : "bg-transparent border-transparent text-[#6B7280] dark:text-[#A1A1AA] hover:text-[#111827] dark:hover:text-white"
                  )}
                  title={isPinned ? "Unpin to Notion rail" : "Pin outline open"}
                >
                  {isPinned ? (
                    <>
                      <Pin className="h-3 w-3" />
                      <span>Pinned</span>
                    </>
                  ) : (
                    <>
                      <PinOff className="h-3 w-3" />
                      <span>Pin</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Progress bar */}
            <div className="h-1 w-full bg-[#F3F4F6] dark:bg-[#18181B] rounded-full overflow-hidden mb-3">
              <div
                className="h-full bg-[#111827] dark:bg-white transition-all duration-150"
                style={{ width: `${progress}%` }}
              />
            </div>

            {/* Heading list */}
            <nav className="space-y-1 max-h-[60vh] overflow-y-auto pr-1">
              {headings.map((h) => {
                const isActive = h.id === activeId;
                return (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => scrollToHeading(h.id)}
                    className={cn(
                      "w-full text-left py-1.5 rounded-lg text-xs transition-all flex items-start gap-2 cursor-pointer",
                      h.level === 1 && "px-2 font-semibold",
                      h.level === 2 && "pl-4 pr-2 font-medium",
                      h.level === 3 && "pl-7 pr-2 font-normal",
                      isActive
                        ? "bg-[#F3F4F6] dark:bg-[#27272A] text-[#111827] dark:text-white font-semibold"
                        : "text-[#6B7280] dark:text-[#A1A1AA] hover:text-[#111827] dark:hover:text-white hover:bg-[#F9FAFB] dark:hover:bg-[#18181B]"
                    )}
                  >
                    <span
                      className={cn(
                        "mt-1.5 h-1.5 w-1.5 rounded-full shrink-0",
                        isActive ? "bg-[#111827] dark:bg-white" : "bg-transparent"
                      )}
                    />
                    <span className="leading-snug line-clamp-2">{h.text}</span>
                  </button>
                );
              })}
            </nav>

            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              className="mt-3 pt-2.5 border-t border-[#E5E7EB] dark:border-[#27272A] w-full flex items-center justify-center gap-1.5 text-[11px] font-medium text-[#6B7280] dark:text-[#A1A1AA] hover:text-[#111827] dark:hover:text-white cursor-pointer"
            >
              <ArrowUp className="h-3 w-3" />
              Back to top
            </button>
          </div>
        )}
      </aside>

      {/* ============================================================ */}
      {/* MOBILE & TABLET FLOATING TOC PILL + DRAWER                   */}
      {/* ============================================================ */}
      <div className="lg:hidden">
        {showMobilePill && (
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open table of contents"
            className="fixed bottom-5 right-4 z-40 inline-flex items-center gap-2 rounded-full bg-[#111827] dark:bg-white text-white dark:text-[#111827] px-4 py-2.5 text-xs font-semibold shadow-lg border border-black/10 dark:border-white/20 cursor-pointer transition-all"
          >
            <ListTree className="h-4 w-4" />
            <span>Contents</span>
            <span className="font-mono text-[11px] opacity-75">{progress}%</span>
          </button>
        )}

        {mobileOpen && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-xs p-0 sm:p-4">
            <div className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-white dark:bg-[#121214] border border-[#E5E7EB] dark:border-[#27272A] p-5 shadow-2xl space-y-4 max-h-[75vh] flex flex-col">
              <div className="flex items-center justify-between pb-3 border-b border-[#E5E7EB] dark:border-[#27272A]">
                <div className="flex items-center gap-2 text-sm font-bold text-[#111827] dark:text-[#F9FAFB]">
                  <ListTree className="h-4 w-4" />
                  <span>Table of Contents</span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close table of contents"
                  className="p-1.5 rounded-full text-[#6B7280] hover:bg-[#F3F4F6] dark:hover:bg-[#27272A] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <nav className="space-y-1 overflow-y-auto flex-1">
                {headings.map((h) => {
                  const isActive = h.id === activeId;
                  return (
                    <button
                      key={`mob-${h.id}`}
                      type="button"
                      onClick={() => scrollToHeading(h.id)}
                      className={cn(
                        "w-full text-left py-2 rounded-xl text-sm transition-all flex items-center gap-2.5 cursor-pointer",
                        h.level === 1 && "px-3 font-semibold",
                        h.level === 2 && "pl-6 pr-3 font-medium",
                        h.level === 3 && "pl-9 pr-3 text-xs",
                        isActive
                          ? "bg-[#F3F4F6] dark:bg-[#27272A] text-[#111827] dark:text-white font-semibold"
                          : "text-[#4B5563] dark:text-[#A1A1AA] hover:bg-[#F9FAFB] dark:hover:bg-[#18181B]"
                      )}
                    >
                      <span
                        className={cn(
                          "h-1.5 w-1.5 rounded-full shrink-0",
                          isActive ? "bg-[#111827] dark:bg-white" : "bg-[#D1D5DB] dark:bg-[#3F3F46]"
                        )}
                      />
                      <span>{h.text}</span>
                    </button>
                  );
                })}
              </nav>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
