"use client";

import { useState, useEffect } from "react";
import {
  Sliders,
  Save,
  RotateCcw,
  Eye,
  CheckCircle2,
  Loader2,
  ExternalLink,
} from "lucide-react";

interface CMSSection {
  id: string;
  sectionKey: string;
  title: string;
  order: number;
  enabled: boolean;
  content: any;
}

export default function AdminHomepageCMSPage() {
  const [sections, setSections] = useState<CMSSection[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const fetchSections = async () => {
    try {
      const res = await fetch("/api/cms/homepage");
      const data = await res.json();
      if (data.sections) {
        setSections(data.sections);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSections();
  }, []);

  const handleToggleEnabled = async (section: CMSSection) => {
    const newEnabled = !section.enabled;
    setSections((prev) =>
      prev.map((s) => (s.sectionKey === section.sectionKey ? { ...s, enabled: newEnabled } : s))
    );

    await fetch("/api/cms/homepage", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sectionKey: section.sectionKey,
        enabled: newEnabled,
      }),
    });
  };

  const handleContentChange = (sectionKey: string, keyPath: string[], value: any) => {
    setSections((prev) =>
      prev.map((s) => {
        if (s.sectionKey !== sectionKey) return s;
        const newContent = { ...s.content };
        if (keyPath.length === 1) {
          newContent[keyPath[0]] = value;
        } else if (keyPath.length === 2) {
          newContent[keyPath[0]] = { ...newContent[keyPath[0]], [keyPath[1]]: value };
        }
        return { ...s, content: newContent };
      })
    );
  };

  const handleSaveSection = async (section: CMSSection) => {
    setSavingKey(section.sectionKey);
    setSuccessMsg(null);
    try {
      const res = await fetch("/api/cms/homepage", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sectionKey: section.sectionKey,
          title: section.title,
          enabled: section.enabled,
          order: section.order,
          content: section.content,
        }),
      });

      if (res.ok) {
        setSuccessMsg(`Saved changes to "${section.title}".`);
        setTimeout(() => setSuccessMsg(null), 3000);
      }
    } catch {
      alert("Failed to save section");
    } finally {
      setSavingKey(null);
    }
  };

  const handleResetDefaults = async () => {
    if (!confirm("Reset all homepage sections to factory default content?")) return;
    setLoading(true);
    try {
      const res = await fetch("/api/cms/homepage/reset", { method: "POST" });
      const data = await res.json();
      if (data.sections) {
        setSections(data.sections);
        setSuccessMsg("Homepage sections reset to defaults.");
        setTimeout(() => setSuccessMsg(null), 3000);
      }
    } catch {
      alert("Reset failed");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#111827] dark:text-white" />
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-5xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#111827] dark:text-[#F9FAFB] flex items-center gap-2.5">
            <Sliders className="h-6 w-6 text-[#6B7280] dark:text-[#A1A1AA]" />
            Homepage Section CMS
          </h1>
          <p className="mt-1 text-sm text-[#6B7280] dark:text-[#A1A1AA] leading-relaxed">
            Edit storefront copy, headings, call-to-action labels, and section visibility.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] px-4 py-2 text-xs font-semibold text-[#111827] dark:text-[#F9FAFB] hover:bg-[#F3F4F6] dark:hover:bg-[#18181B] transition-colors shadow-xs"
          >
            <Eye className="h-3.5 w-3.5" />
            Preview home
            <ExternalLink className="h-3 w-3" />
          </a>
          <button
            type="button"
            onClick={handleResetDefaults}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] px-4 py-2 text-xs font-medium text-[#6B7280] dark:text-[#A1A1AA] hover:text-[#EF4444] hover:border-[#EF4444]/40 transition-colors cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset defaults
          </button>
        </div>
      </div>

      {successMsg && (
        <div className="rounded-xl border border-[#10B981]/30 bg-[#ECFDF5] dark:bg-[#10B981]/10 p-4 text-xs font-medium text-[#059669] dark:text-[#10B981] flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Sections List */}
      <div className="space-y-5">
        {sections.map((section) => (
          <div
            key={section.id}
            className={`rounded-2xl border transition-all shadow-xs ${
              section.enabled
                ? "border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214]"
                : "border-[#E5E7EB]/60 dark:border-[#27272A]/60 bg-[#F9FAFB] dark:bg-[#09090B] opacity-70"
            }`}
          >
            {/* Section Card Top Bar */}
            <div className="px-6 py-4 border-b border-[#E5E7EB] dark:border-[#27272A] flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <span className="font-mono text-xs font-semibold text-[#6B7280] dark:text-[#A1A1AA]">
                  #{section.order + 1}
                </span>
                <h3 className="font-bold text-[#111827] dark:text-[#F9FAFB] text-sm truncate">
                  {section.title}
                </h3>
                <span className="font-mono text-[11px] text-[#9CA3AF] dark:text-[#71717A] hidden sm:inline">
                  {section.sectionKey}
                </span>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => handleToggleEnabled(section)}
                  className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full transition-colors cursor-pointer ${
                    section.enabled
                      ? "bg-[#ECFDF5] dark:bg-[#10B981]/10 text-[#059669] dark:text-[#10B981] border border-[#10B981]/30"
                      : "bg-[#F3F4F6] dark:bg-[#18181B] text-[#6B7280] dark:text-[#A1A1AA] border border-[#E5E7EB] dark:border-[#27272A]"
                  }`}
                >
                  {section.enabled ? "Enabled" : "Disabled"}
                </button>
                <button
                  type="button"
                  onClick={() => handleSaveSection(section)}
                  disabled={savingKey === section.sectionKey}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#111827] hover:bg-[#1F2937] dark:bg-white dark:hover:bg-[#E5E7EB] px-4 py-1.5 text-xs font-semibold text-white dark:text-[#111827] transition-colors shadow-xs disabled:opacity-50 cursor-pointer"
                >
                  {savingKey === section.sectionKey ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Save className="h-3.5 w-3.5" />
                  )}
                  Save
                </button>
              </div>
            </div>

            {/* Section Specific Editable Fields */}
            <div className="p-6 space-y-4 text-sm">
              {section.sectionKey === "hero" && (
                <>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-[#111827] dark:text-[#F9FAFB]">Badge label</label>
                    <input
                      type="text"
                      value={section.content?.badge || ""}
                      onChange={(e) => handleContentChange("hero", ["badge"], e.target.value)}
                      className="w-full rounded-xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#18181B] px-3.5 py-2 text-sm text-[#111827] dark:text-[#F9FAFB] focus:border-[#111827] dark:focus:border-white focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-[#111827] dark:text-[#F9FAFB]">Headline title</label>
                    <input
                      type="text"
                      value={section.content?.title || ""}
                      onChange={(e) => handleContentChange("hero", ["title"], e.target.value)}
                      className="w-full rounded-xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#18181B] px-3.5 py-2 text-sm text-[#111827] dark:text-[#F9FAFB] font-semibold focus:border-[#111827] dark:focus:border-white focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-[#111827] dark:text-[#F9FAFB]">Subtitle description</label>
                    <textarea
                      rows={2}
                      value={section.content?.subtitle || ""}
                      onChange={(e) => handleContentChange("hero", ["subtitle"], e.target.value)}
                      className="w-full rounded-xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#18181B] px-3.5 py-2 text-sm text-[#111827] dark:text-[#F9FAFB] focus:border-[#111827] dark:focus:border-white focus:outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-[#111827] dark:text-[#F9FAFB]">Primary button text</label>
                      <input
                        type="text"
                        value={section.content?.primaryButton?.text || ""}
                        onChange={(e) => handleContentChange("hero", ["primaryButton", "text"], e.target.value)}
                        className="w-full rounded-xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#18181B] px-3.5 py-2 text-sm text-[#111827] dark:text-[#F9FAFB] focus:border-[#111827] dark:focus:border-white focus:outline-none"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-[#111827] dark:text-[#F9FAFB]">Secondary button text</label>
                      <input
                        type="text"
                        value={section.content?.secondaryButton?.text || ""}
                        onChange={(e) => handleContentChange("hero", ["secondaryButton", "text"], e.target.value)}
                        className="w-full rounded-xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#18181B] px-3.5 py-2 text-sm text-[#111827] dark:text-[#F9FAFB] focus:border-[#111827] dark:focus:border-white focus:outline-none"
                      />
                    </div>
                  </div>
                </>
              )}

              {section.sectionKey === "features" && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-[#111827] dark:text-[#F9FAFB]">Label</label>
                      <input
                        type="text"
                        value={section.content?.tagline || ""}
                        onChange={(e) => handleContentChange("features", ["tagline"], e.target.value)}
                        className="w-full rounded-xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#18181B] px-3.5 py-2 text-sm text-[#111827] dark:text-[#F9FAFB] focus:border-[#111827] dark:focus:border-white focus:outline-none"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-[#111827] dark:text-[#F9FAFB]">Features title</label>
                      <input
                        type="text"
                        value={section.content?.title || ""}
                        onChange={(e) => handleContentChange("features", ["title"], e.target.value)}
                        className="w-full rounded-xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#18181B] px-3.5 py-2 text-sm text-[#111827] dark:text-[#F9FAFB] font-semibold focus:border-[#111827] dark:focus:border-white focus:outline-none"
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-[#111827] dark:text-[#F9FAFB]">Description</label>
                    <textarea
                      rows={2}
                      value={section.content?.description || ""}
                      onChange={(e) => handleContentChange("features", ["description"], e.target.value)}
                      className="w-full rounded-xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#18181B] px-3.5 py-2 text-sm text-[#111827] dark:text-[#F9FAFB] focus:border-[#111827] dark:focus:border-white focus:outline-none"
                    />
                  </div>
                </>
              )}

              {section.sectionKey === "how_it_works" && (
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[#111827] dark:text-[#F9FAFB]">Workflow title</label>
                  <input
                    type="text"
                    value={section.content?.title || ""}
                    onChange={(e) => handleContentChange("how_it_works", ["title"], e.target.value)}
                    className="w-full rounded-xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#18181B] px-3.5 py-2 text-sm text-[#111827] dark:text-[#F9FAFB] focus:border-[#111827] dark:focus:border-white focus:outline-none"
                  />
                </div>
              )}

              {section.sectionKey === "pricing" && (
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[#111827] dark:text-[#F9FAFB]">Pricing section title</label>
                  <input
                    type="text"
                    value={section.content?.title || ""}
                    onChange={(e) => handleContentChange("pricing", ["title"], e.target.value)}
                    className="w-full rounded-xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#18181B] px-3.5 py-2 text-sm text-[#111827] dark:text-[#F9FAFB] focus:border-[#111827] dark:focus:border-white focus:outline-none"
                  />
                </div>
              )}

              {section.sectionKey === "faq" && (
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[#111827] dark:text-[#F9FAFB]">FAQ section title</label>
                  <input
                    type="text"
                    value={section.content?.title || ""}
                    onChange={(e) => handleContentChange("faq", ["title"], e.target.value)}
                    className="w-full rounded-xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#18181B] px-3.5 py-2 text-sm text-[#111827] dark:text-[#F9FAFB] focus:border-[#111827] dark:focus:border-white focus:outline-none"
                  />
                </div>
              )}

              {section.sectionKey === "footer" && (
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[#111827] dark:text-[#F9FAFB]">Copyright notice</label>
                  <input
                    type="text"
                    value={section.content?.copyright || ""}
                    onChange={(e) => handleContentChange("footer", ["copyright"], e.target.value)}
                    className="w-full rounded-xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#18181B] px-3.5 py-2 text-sm text-[#111827] dark:text-[#F9FAFB] focus:border-[#111827] dark:focus:border-white focus:outline-none"
                  />
                </div>
              )}

              {/* JSON preview */}
              <details className="mt-4 text-xs text-[#6B7280] dark:text-[#A1A1AA]">
                <summary className="cursor-pointer hover:text-[#111827] dark:hover:text-white font-medium">
                  Inspect section JSON
                </summary>
                <pre className="mt-2 rounded-xl bg-[#F9FAFB] dark:bg-[#09090B] border border-[#E5E7EB] dark:border-[#27272A] p-4 font-mono text-[11px] text-[#4B5563] dark:text-[#D4D4D8] overflow-x-auto">
                  {JSON.stringify(section.content, null, 2)}
                </pre>
              </details>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
