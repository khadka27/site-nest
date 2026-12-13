"use client";

import { useState, useEffect } from "react";
import { Tags, Plus, Trash2, Loader2 } from "lucide-react";

interface CategoryItem {
  id: string;
  name: string;
  slug: string;
  description?: string;
  _count: { websites: number };
}

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [creating, setCreating] = useState(false);

  const fetchCategories = async () => {
    try {
      const res = await fetch("/api/admin/categories");
      const data = await res.json();
      if (data.categories) setCategories(data.categories);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setCreating(true);
    try {
      const res = await fetch("/api/admin/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), description: description.trim() }),
      });

      if (res.ok) {
        setName("");
        setDescription("");
        await fetchCategories();
      } else {
        const data = await res.json();
        alert(data.error || "Failed to create category");
      }
    } catch {
      alert("Error creating category");
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this category?")) return;
    try {
      const res = await fetch(`/api/admin/categories/${id}`, { method: "DELETE" });
      if (res.ok) {
        setCategories((prev) => prev.filter((c) => c.id !== id));
      }
    } catch {
      alert("Error deleting category");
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
    <div className="space-y-8 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#111827] dark:text-[#F9FAFB] flex items-center gap-2.5">
          <Tags className="h-6 w-6 text-[#6B7280] dark:text-[#A1A1AA]" />
          Product Categories
        </h1>
        <p className="mt-1 text-sm text-[#6B7280] dark:text-[#A1A1AA] leading-relaxed">
          Organize botanical formulations into health-goal categories displayed in the storefront filter tree.
        </p>
      </div>

      {/* Create form */}
      <div className="rounded-2xl border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] p-6 space-y-4 shadow-xs">
        <h2 className="text-sm font-bold text-[#111827] dark:text-[#F9FAFB]">Add category</h2>
        <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <input
            type="text"
            required
            placeholder="Category name (e.g. Gut Health)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#18181B] px-3.5 py-2.5 text-sm text-[#111827] dark:text-[#F9FAFB] placeholder-[#9CA3AF] focus:border-[#111827] dark:focus:border-white focus:outline-none"
          />
          <input
            type="text"
            placeholder="Brief description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#18181B] px-3.5 py-2.5 text-sm text-[#111827] dark:text-[#F9FAFB] placeholder-[#9CA3AF] focus:border-[#111827] dark:focus:border-white focus:outline-none"
          />
          <button
            type="submit"
            disabled={creating || !name}
            className="w-full inline-flex items-center justify-center gap-1.5 rounded-full bg-[#111827] hover:bg-[#1F2937] dark:bg-white dark:hover:bg-[#E5E7EB] px-4 py-2.5 text-xs font-semibold text-white dark:text-[#111827] disabled:opacity-50 transition-all cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Create category
          </button>
        </form>
      </div>

      {/* List */}
      <div className="rounded-2xl border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] overflow-hidden divide-y divide-[#E5E7EB] dark:divide-[#27272A] shadow-xs">
        {categories.map((cat) => (
          <div key={cat.id} className="p-5 flex items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="font-semibold text-[#111827] dark:text-[#F9FAFB] text-sm">{cat.name}</p>
              <p className="font-mono text-[#6B7280] dark:text-[#A1A1AA] text-xs mt-0.5">slug: {cat.slug}</p>
              {cat.description && (
                <p className="text-xs text-[#6B7280] dark:text-[#A1A1AA] mt-1 leading-relaxed">{cat.description}</p>
              )}
            </div>
            <div className="flex items-center gap-4 shrink-0">
              <span className="font-mono text-xs px-2.5 py-1 rounded-full bg-[#F3F4F6] dark:bg-[#18181B] text-[#4B5563] dark:text-[#D4D4D8] border border-[#E5E7EB] dark:border-[#27272A]">
                {cat._count?.websites || 0} products
              </span>
              <button
                type="button"
                onClick={() => handleDelete(cat.id)}
                className="p-2 rounded-lg text-[#6B7280] hover:text-[#EF4444] hover:bg-[#FEF2F2] dark:hover:bg-[#EF4444]/10 transition-colors cursor-pointer"
                title="Delete category"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
