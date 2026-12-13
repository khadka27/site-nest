import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Plus, FileEdit, BookOpen } from "lucide-react";
import { formatDate } from "@/lib/utils";
import DeleteArticleButton from "@/components/admin/DeleteArticleButton";

export default async function AdminArticlesPage() {
  const articles = await prisma.article.findMany({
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
            <BookOpen className="h-6 w-6 text-[#6B7280] dark:text-[#A1A1AA]" />
            Research Articles CMS
          </h1>
          <p className="mt-1 text-sm text-[#6B7280] dark:text-[#A1A1AA] leading-relaxed">
            Create and edit long-form botanical articles with custom hero sections, key takeaways, and Notion-style floating TOC.
          </p>
        </div>

        <Link
          href="/admin/articles/new"
          className="inline-flex items-center gap-2 rounded-full bg-[#111827] hover:bg-[#1F2937] dark:bg-white dark:hover:bg-[#E5E7EB] px-5 py-2.5 text-xs font-semibold text-white dark:text-[#111827] shadow-xs transition-all shrink-0"
        >
          <Plus className="h-4 w-4" />
          New article
        </Link>
      </div>

      {articles.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] p-14 text-center space-y-3">
          <BookOpen className="h-9 w-9 text-[#9CA3AF] mx-auto" />
          <h2 className="text-base font-bold text-[#111827] dark:text-[#F9FAFB]">
            No articles created yet
          </h2>
          <p className="text-xs text-[#6B7280] dark:text-[#A1A1AA] max-w-md mx-auto leading-relaxed">
            Publish clinical research guides with custom hero layouts, WebP cover imagery, key takeaways, and automatic Table of Contents.
          </p>
          <div className="pt-2">
            <Link
              href="/admin/articles/new"
              className="inline-flex items-center gap-2 rounded-full bg-[#111827] dark:bg-white px-5 py-2 text-xs font-semibold text-white dark:text-[#111827]"
            >
              Write first article
            </Link>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] overflow-x-auto shadow-xs">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F9FAFB] dark:bg-[#18181B] border-b border-[#E5E7EB] dark:border-[#27272A] text-[#6B7280] dark:text-[#A1A1AA] text-xs font-semibold">
              <tr>
                <th className="px-5 py-3.5">Article</th>
                <th className="px-5 py-3.5">Slug</th>
                <th className="px-5 py-3.5">Hero Style</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Updated</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB] dark:divide-[#27272A] text-xs">
              {articles.map((article) => (
                <tr
                  key={article.id}
                  className="hover:bg-[#F9FAFB] dark:hover:bg-[#18181B]/60 transition-colors"
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      {article.coverImage && (
                        <img
                          src={article.coverImage}
                          alt={article.title}
                          className="h-10 w-14 rounded-lg object-cover border border-[#E5E7EB] dark:border-[#27272A] shrink-0"
                        />
                      )}
                      <div className="min-w-0">
                        <p className="font-semibold text-[#111827] dark:text-[#F9FAFB] text-sm truncate max-w-xs">
                          {article.title}
                        </p>
                        <p className="text-[11px] text-[#6B7280] dark:text-[#A1A1AA]">
                          {article.category || "Research"} {article.readTime ? `• ${article.readTime}` : ""}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4 font-mono text-[#4B5563] dark:text-[#D4D4D8]">
                    /articles/{article.slug}
                  </td>
                  <td className="px-5 py-4 font-mono text-[#6B7280] dark:text-[#A1A1AA]">
                    {article.heroStyle}
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                        article.published
                          ? "bg-[#ECFDF5] dark:bg-[#10B981]/10 text-[#059669] dark:text-[#10B981] border border-[#10B981]/30"
                          : "bg-[#F3F4F6] dark:bg-[#18181B] text-[#6B7280] dark:text-[#A1A1AA] border border-[#E5E7EB] dark:border-[#27272A]"
                      }`}
                    >
                      {article.published ? "Published" : "Draft"}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-[#6B7280] dark:text-[#A1A1AA]">
                    {formatDate(article.updatedAt)}
                  </td>
                  <td className="px-5 py-4 text-right">
                    <div className="inline-flex items-center gap-2">
                      <Link
                        href={`/admin/articles/${article.id}`}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#18181B] px-3 py-1.5 text-xs font-semibold text-[#111827] dark:text-[#F9FAFB] hover:bg-[#F3F4F6] dark:hover:bg-[#27272A]"
                      >
                        <FileEdit className="h-3.5 w-3.5" />
                        Edit
                      </Link>
                      <DeleteArticleButton id={article.id} title={article.title} />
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
