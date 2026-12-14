"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Save,
  ArrowLeft,
  Image as ImageIcon,
  Loader2,
  CheckCircle2,
  AlertCircle,
  UserCheck,
  Mail,
  Award,
  Globe,
  Share2,
} from "lucide-react";
import { slugify } from "@/lib/utils";
import type { AuthorSocialLinks } from "@/lib/seo";

export interface AuthorFormData {
  id?: string;
  name: string;
  slug: string;
  email: string;
  expertise: string;
  bio: string;
  avatarUrl: string;
  socialLinks: AuthorSocialLinks;
}

interface AuthorCmsFormProps {
  initialData?: AuthorFormData;
  mode: "create" | "edit";
}

export default function AuthorCmsForm({
  initialData,
  mode,
}: AuthorCmsFormProps) {
  const router = useRouter();
  const avatarInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState(initialData?.name || "");
  const [slug, setSlug] = useState(initialData?.slug || "");
  const [slugEdited, setSlugEdited] = useState(Boolean(initialData?.slug));
  const [email, setEmail] = useState(initialData?.email || "");
  const [expertise, setExpertise] = useState(initialData?.expertise || "");
  const [bio, setBio] = useState(initialData?.bio || "");
  const [avatarUrl, setAvatarUrl] = useState(initialData?.avatarUrl || "");
  const [socialLinks, setSocialLinks] = useState<AuthorSocialLinks>(
    initialData?.socialLinks || {}
  );

  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [slugStatus, setSlugStatus] = useState<"idle" | "checking" | "available" | "taken">("idle");
  const [suggestedSlug, setSuggestedSlug] = useState<string | null>(null);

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
        const res = await fetch(`/api/cms/authors/check-slug?${params.toString()}`, {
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
  }, [slug, mode, initialData?.id]);

  const handleNameChange = (val: string) => {
    setName(val);
    if (!slugEdited) {
      setSlug(slugify(val));
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingAvatar(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/cms/media", { method: "POST", body: formData });
      const data = await res.json();
      if (res.ok && data.media?.url) {
        setAvatarUrl(data.media.url);
      } else {
        setError(data.error || "Failed to upload avatar");
      }
    } catch {
      setError("Network error while uploading avatar");
    } finally {
      setUploadingAvatar(false);
      e.target.value = "";
    }
  };

  const updateSocial = (key: keyof AuthorSocialLinks, val: string) => {
    setSocialLinks((prev) => ({ ...prev, [key]: val }));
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

    try {
      const url =
        mode === "create"
          ? "/api/cms/authors"
          : `/api/cms/authors/${initialData?.id}`;
      const method = mode === "create" ? "POST" : "PATCH";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          slug,
          email,
          expertise,
          bio,
          avatarUrl,
          socialLinks,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to save author");
      }

      setSuccess(
        mode === "create"
          ? "Author profile created & added to sitemap!"
          : "Author profile updated!"
      );

      if (mode === "create" && data.author?.id) {
        router.push(`/admin/authors/${data.author.id}`);
        router.refresh();
      } else {
        router.refresh();
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to save author");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8 max-w-5xl pb-12">
      {/* Sticky Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E5E7EB] dark:border-[#27272A]">
        <div>
          <Link
            href="/admin/authors"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6B7280] dark:text-[#A1A1AA] hover:text-[#111827] dark:hover:text-white mb-1.5"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to authors
          </Link>
          <h1 className="text-2xl font-bold tracking-tight text-[#111827] dark:text-[#F9FAFB]">
            {mode === "create" ? "Create Author Profile" : `Edit: ${name || "Author"}`}
          </h1>
        </div>

        <button
          type="submit"
          disabled={saving || slugStatus === "taken"}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-[#111827] hover:bg-[#1F2937] dark:bg-white dark:hover:bg-[#E5E7EB] px-6 py-2.5 text-xs font-semibold text-white dark:text-[#111827] shadow-xs transition-all disabled:opacity-50 cursor-pointer"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          {mode === "create" ? "Save author" : "Update author"}
        </button>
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

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Core Identity & Expertise */}
        <div className="lg:col-span-7 rounded-2xl border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] p-6 space-y-5 shadow-xs">
          <h2 className="text-sm font-bold text-[#111827] dark:text-[#F9FAFB] flex items-center gap-2">
            <UserCheck className="h-4 w-4 text-[#10B981]" />
            Author Identity & Credentials
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#111827] dark:text-[#F9FAFB]">
                Full name *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Dr. Elena Vance, Ph.D."
                value={name}
                onChange={(e) => handleNameChange(e.target.value)}
                className="w-full rounded-xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#18181B] px-3.5 py-2.5 text-sm font-semibold text-[#111827] dark:text-[#F9FAFB] focus:border-[#111827] dark:focus:border-white focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#111827] dark:text-[#F9FAFB]">
                Profile URL slug *
              </label>
              <div
                className={`flex rounded-xl border bg-[#F9FAFB] dark:bg-[#18181B] overflow-hidden ${
                  slugStatus === "taken"
                    ? "border-[#EF4444]"
                    : slugStatus === "available"
                    ? "border-[#10B981]/60"
                    : "border-[#E5E7EB] dark:border-[#27272A]"
                }`}
              >
                <span className="flex items-center px-2.5 bg-[#F3F4F6] dark:bg-[#27272A] text-[11px] font-mono text-[#6B7280] dark:text-[#A1A1AA] border-r border-[#E5E7EB] dark:border-[#27272A]">
                  /authors/
                </span>
                <input
                  type="text"
                  required
                  placeholder="dr-elena-vance"
                  value={slug}
                  onChange={(e) => {
                    setSlugEdited(true);
                    setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"));
                  }}
                  className="flex-1 min-w-0 bg-transparent px-2.5 py-2 text-xs font-mono text-[#111827] dark:text-[#F9FAFB] focus:outline-none"
                />
              </div>
              {slugStatus === "checking" && (
                <p className="text-[11px] text-[#6B7280] dark:text-[#A1A1AA] flex items-center gap-1">
                  <Loader2 className="h-3 w-3 animate-spin" />
                  Checking...
                </p>
              )}
              {slugStatus === "available" && (
                <p className="text-[11px] text-[#059669] dark:text-[#10B981] flex items-center gap-1 font-medium">
                  <CheckCircle2 className="h-3 w-3" />
                  Slug available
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
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#111827] dark:text-[#F9FAFB] flex items-center gap-1.5">
                <Mail className="h-3.5 w-3.5 text-[#6B7280]" />
                Email address *
              </label>
              <input
                type="email"
                required
                placeholder="author@topsupplementsonline.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#18181B] px-3.5 py-2 text-xs text-[#111827] dark:text-[#F9FAFB] focus:border-[#111827] dark:focus:border-white focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#111827] dark:text-[#F9FAFB] flex items-center gap-1.5">
                <Award className="h-3.5 w-3.5 text-[#6B7280]" />
                Expert in (comma separated)
              </label>
              <input
                type="text"
                placeholder="Biochemistry, Adaptogens, Longevity"
                value={expertise}
                onChange={(e) => setExpertise(e.target.value)}
                className="w-full rounded-xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#18181B] px-3.5 py-2 text-xs text-[#111827] dark:text-[#F9FAFB] focus:border-[#111827] dark:focus:border-white focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#111827] dark:text-[#F9FAFB]">
              Profile description & biography
            </label>
            <textarea
              rows={4}
              placeholder="Write author background, research focus, academic credentials, and editorial review standards..."
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full rounded-xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#18181B] px-3.5 py-2.5 text-sm text-[#111827] dark:text-[#F9FAFB] placeholder-[#9CA3AF] focus:border-[#111827] dark:focus:border-white focus:outline-none leading-relaxed"
            />
          </div>
        </div>

        {/* Profile Photo & Social Media Profiles */}
        <div className="lg:col-span-5 space-y-6">
          {/* Avatar Upload */}
          <div className="rounded-2xl border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] p-6 space-y-4 shadow-xs">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-[#111827] dark:text-[#F9FAFB]">
                Profile Portrait (Auto WebP)
              </h2>
              <button
                type="button"
                onClick={() => avatarInputRef.current?.click()}
                disabled={uploadingAvatar}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#F3F4F6] dark:bg-[#18181B] hover:bg-[#E5E7EB] dark:hover:bg-[#27272A] border border-[#E5E7EB] dark:border-[#27272A] px-3 py-1.5 text-xs font-semibold cursor-pointer"
              >
                {uploadingAvatar ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <ImageIcon className="h-3.5 w-3.5" />
                )}
                Upload photo
              </button>
              <input
                ref={avatarInputRef}
                type="file"
                accept="image/*"
                onChange={handleAvatarUpload}
                className="hidden"
              />
            </div>

            <div className="flex items-center gap-4">
              <div className="h-20 w-20 rounded-2xl overflow-hidden border border-[#E5E7EB] dark:border-[#27272A] bg-[#F3F4F6] dark:bg-[#18181B] flex items-center justify-center shrink-0">
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt={name || "Author portrait"}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="text-xl font-bold text-[#9CA3AF]">
                    {(name || "A").slice(0, 1).toUpperCase()}
                  </span>
                )}
              </div>
              <div className="flex-1 space-y-1.5">
                <input
                  type="text"
                  placeholder="https://... or /uploads/..."
                  value={avatarUrl}
                  onChange={(e) => setAvatarUrl(e.target.value)}
                  className="w-full rounded-xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#18181B] px-3 py-2 text-xs font-mono text-[#111827] dark:text-[#F9FAFB] focus:outline-none"
                />
                {slug && (
                  <p className="text-[11px] font-mono text-[#6B7280] dark:text-[#A1A1AA] flex items-center gap-1">
                    <Globe className="h-3 w-3 text-[#10B981]" />
                    /authors/{slug}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Social Media Links */}
          <div className="rounded-2xl border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] p-6 space-y-3.5 shadow-xs">
            <h2 className="text-sm font-bold text-[#111827] dark:text-[#F9FAFB] flex items-center gap-2">
              <Share2 className="h-4 w-4 text-[#10B981]" />
              Social Media & Research Profiles
            </h2>

            {(
              [
                { key: "linkedin", label: "LinkedIn", placeholder: "https://linkedin.com/in/username" },
                { key: "twitter", label: "X / Twitter", placeholder: "https://x.com/username" },
                { key: "instagram", label: "Instagram", placeholder: "https://instagram.com/username" },
                { key: "youtube", label: "YouTube", placeholder: "https://youtube.com/@channel" },
                { key: "orcid", label: "ORCID / ResearchGate", placeholder: "https://orcid.org/0000-..." },
                { key: "website", label: "Personal Website", placeholder: "https://..." },
              ] as const
            ).map((field) => (
              <div key={field.key} className="space-y-1">
                <label className="text-[11px] font-semibold text-[#6B7280] dark:text-[#A1A1AA]">
                  {field.label}
                </label>
                <input
                  type="url"
                  placeholder={field.placeholder}
                  value={socialLinks[field.key] || ""}
                  onChange={(e) => updateSocial(field.key, e.target.value)}
                  className="w-full rounded-xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#18181B] px-3 py-2 text-xs font-mono text-[#111827] dark:text-[#F9FAFB] placeholder-[#9CA3AF] focus:border-[#111827] dark:focus:border-white focus:outline-none"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </form>
  );
}
