import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Plus, FileEdit, FlaskConical, ExternalLink } from "lucide-react";
import { formatDate } from "@/lib/utils";
import DeleteArticleButton from "@/components/admin/DeleteArticleButton";

export default async function AdminIngredientsPage() {
  const ingredients = await prisma.ingredient.findMany({
    include: {
      author: { select: { name: true } },
    },
    orderBy: { updatedAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#111827] dark:text-[#F9FAFB] flex items-center gap-2.5">
            <FlaskConical className="h-6 w-6 text-[#6B7280] dark:text-[#A1A1AA]" />
            Ingredients CMS
          </h1>
          <p className="mt-1 text-sm text-[#6B7280] dark:text-[#A1A1AA] leading-relaxed">
            Create and edit bioactive ingredient monographs with custom hero layouts, key takeaways, FAQs, and Notion-style floating TOC.
          </p>
        </div>

        <Link
          href="/admin/ingredients/new"
          className="inline-flex items-center gap-2 rounded-full bg-[#111827] hover:bg-[#1F2937] dark:bg-white dark:hover:bg-[#E5E7EB] px-5 py-2.5 text-xs font-semibold text-white dark:text-[#111827] shadow-xs transition-all shrink-0"
        >
          <Plus className="h-4 w-4" />
          New ingredient
        </Link>
      </div>

      {ingredients.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] p-14 text-center space-y-3">
          <FlaskConical className="h-9 w-9 text-[#9CA3AF] mx-auto" />
          <h2 className="text-base font-bold text-[#111827] dark:text-[#F9FAFB]">
            No ingredients created yet
          </h2>
          <p className="text-xs text-[#6B7280] dark:text-[#A1A1AA] max-w-md mx-auto leading-relaxed">
            Publish clinical ingredient monographs with custom hero designs, WebP imagery, key highlights, and auto-generated schema &amp; sitemap.
          </p>
          <div className="pt-2">
            <Link
              href="/admin/ingredients/new"
              className="inline-flex items-center gap-2 rounded-full bg-[#111827] dark:bg-white px-5 py-2 text-xs font-semibold text-white dark:text-[#111827]"
            >
              Add first ingredient
            </Link>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] overflow-x-auto shadow-xs">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F9FAFB] dark:bg-[#18181B] border-b border-[#E5E7EB] dark:border-[#27272A] text-[#6B7280] dark:text-[#A1A1AA] text-xs font-semibold">
              <tr>
                <th className="px-5 py-3.5">Ingredient</th>
                <th className="px-5 py-3.5">Slug</th>
                <th className="px-5 py-3.5">Hero Style</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Updated</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB] dark:divide-[#27272A] text-xs">
              {ingredients.map((item) => (
                <tr
                  key={item.id}
                  className="hover:bg-[#F9FAFB] dark:hover:bg-[#18181B]/60 transition-colors"
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      {(item.coverImage || item.heroImage) && (
                        <img
                          src={item.coverImage || item.heroImage || ""}
                          alt={item.title}
                          className="h-10 w-14 rounded-lg object-cover border border-[#E5E7EB] dark:border-[#27272A] shrink-0"
                        />
                      )}
                      <div className="min-w-0">
                        <p className="font-semibold text-[#111827] dark:text-[#F9FAFB] text-sm truncate max-w-xs">
                          {item.title}
                        </p>
                        <p className="text-[11px] text-[#6B7280] dark:text-[#A1A1AA]">
                          {item.category || "Botanicals"} {item.readTime ? `• ${item.readTime}` : ""}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4 font-mono text-[#4B5563] dark:text-[#D4D4D8]">
                    /ingredients/{item.slug}
                  </td>
                  <td className="px-5 py-4 font-mono text-[#6B7280] dark:text-[#A1A1AA]">
                    {item.heroStyle}
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={
                        item.published
                          ? "inline-flex items-center gap-1.5 rounded-full bg-[#ECFDF5] dark:bg-[#10B981]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#059669] dark:text-[#10B981]"
                          : "inline-flex items-center gap-1.5 rounded-full bg-[#F3F4F6] dark:bg-[#27272A] px-2.5 py-0.5 text-[11px] font-semibold text-[#6B7280] dark:text-[#A1A1AA]"
                      }
                    >
                      {item.published ? "Published" : "Draft"}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-[#6B7280] dark:text-[#A1A1AA]">
                    {formatDate(item.updatedAt)}
                  </td>
                  <td className="px-5 py-4 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      {item.published && (
                        <Link
                          href={`/ingredients/${item.slug}`}
                          target="_blank"
                          className="p-2 rounded-full text-[#6B7280] hover:text-[#111827] dark:hover:text-white hover:bg-[#F3F4F6] dark:hover:bg-[#27272A]"
                          title="View live ingredient"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </Link>
                      )}
                      <Link
                        href={`/admin/ingredients/${item.id}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F3F4F6] dark:bg-[#18181B] hover:bg-[#E5E7EB] dark:hover:bg-[#27272A] text-[#111827] dark:text-[#F9FAFB] font-semibold"
                      >
                        <FileEdit className="h-3.5 w-3.5" />
                        Edit
                      </Link>
                      <DeleteArticleButton
                        id={item.id}
                        title={item.title}
                        apiBase="/api/cms/ingredients"
                        itemLabel="ingredient"
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
