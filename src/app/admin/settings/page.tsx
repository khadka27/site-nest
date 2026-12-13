"use client";

import { useState, useEffect } from "react";
import { Settings, Save, CheckCircle2, Loader2 } from "lucide-react";

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((res) => res.json())
      .then((data) => {
        if (data.settings) setSettings(data.settings);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);

    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });

      if (res.ok) {
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
      }
    } catch {
      alert("Error saving settings");
    } finally {
      setSaving(false);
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
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#111827] dark:text-[#F9FAFB] flex items-center gap-2.5">
          <Settings className="h-6 w-6 text-[#6B7280] dark:text-[#A1A1AA]" />
          Platform Configuration
        </h1>
        <p className="mt-1 text-sm text-[#6B7280] dark:text-[#A1A1AA] leading-relaxed">
          Global storage limits, upload constraints, and domain settings.
        </p>
      </div>

      {saved && (
        <div className="rounded-xl border border-[#10B981]/30 bg-[#ECFDF5] dark:bg-[#10B981]/10 p-4 text-xs font-medium text-[#059669] dark:text-[#10B981] flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4" />
          <span>Saved changes successfully.</span>
        </div>
      )}

      <form onSubmit={handleSave} className="rounded-2xl border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] p-6 sm:p-8 space-y-6 shadow-xs">
        <div className="space-y-5 text-sm">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#111827] dark:text-[#F9FAFB]">Platform name</label>
            <input
              type="text"
              value={settings.platform_name || ""}
              onChange={(e) => setSettings({ ...settings, platform_name: e.target.value })}
              className="w-full rounded-xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#18181B] px-3.5 py-2.5 text-sm text-[#111827] dark:text-[#F9FAFB] focus:border-[#111827] dark:focus:border-white focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#111827] dark:text-[#F9FAFB]">Primary domain</label>
              <input
                type="text"
                value={settings.base_domain || ""}
                onChange={(e) => setSettings({ ...settings, base_domain: e.target.value })}
                className="w-full rounded-xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#18181B] px-3.5 py-2.5 text-sm text-[#111827] dark:text-[#F9FAFB] font-mono focus:border-[#111827] dark:focus:border-white focus:outline-none"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#111827] dark:text-[#F9FAFB]">Subdomain host</label>
              <input
                type="text"
                value={settings.website_base_domain || ""}
                onChange={(e) => setSettings({ ...settings, website_base_domain: e.target.value })}
                className="w-full rounded-xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#18181B] px-3.5 py-2.5 text-sm text-[#111827] dark:text-[#F9FAFB] font-mono focus:border-[#111827] dark:focus:border-white focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#111827] dark:text-[#F9FAFB]">Max ZIP size (MB)</label>
              <input
                type="number"
                value={settings.max_upload_size_mb || 50}
                onChange={(e) => setSettings({ ...settings, max_upload_size_mb: Number(e.target.value) })}
                className="w-full rounded-xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#18181B] px-3.5 py-2.5 text-sm text-[#111827] dark:text-[#F9FAFB] font-mono focus:border-[#111827] dark:focus:border-white focus:outline-none"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#111827] dark:text-[#F9FAFB]">Max uncompressed size (MB)</label>
              <input
                type="number"
                value={settings.max_uncompressed_mb || 250}
                onChange={(e) => setSettings({ ...settings, max_uncompressed_mb: Number(e.target.value) })}
                className="w-full rounded-xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#18181B] px-3.5 py-2.5 text-sm text-[#111827] dark:text-[#F9FAFB] font-mono focus:border-[#111827] dark:focus:border-white focus:outline-none"
              />
            </div>
          </div>

          <div className="pt-2">
            <label className="flex items-center gap-3 text-sm text-[#4B5563] dark:text-[#D4D4D8] cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(settings.allow_user_registration)}
                onChange={(e) => setSettings({ ...settings, allow_user_registration: e.target.checked })}
                className="h-4 w-4 rounded border-[#D1D5DB] dark:border-[#3F3F46] accent-[#111827] dark:accent-white"
              />
              <span>Allow new accounts to register</span>
            </label>
          </div>
        </div>

        <div className="flex justify-end pt-4 border-t border-[#E5E7EB] dark:border-[#27272A]">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-full bg-[#111827] hover:bg-[#1F2937] dark:bg-white dark:hover:bg-[#E5E7EB] px-6 py-2.5 text-xs font-semibold text-white dark:text-[#111827] disabled:opacity-50 transition-all cursor-pointer"
          >
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
            Save changes
          </button>
        </div>
      </form>
    </div>
  );
}
