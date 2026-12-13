import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Plus, FileEdit, UserCheck, Mail, ExternalLink } from "lucide-react";
import DeleteAuthorButton from "@/components/admin/DeleteAuthorButton";
import { formatDate } from "@/lib/utils";

export default async function AdminAuthorsPage() {
  const authors = await prisma.author.findMany({
    include: {
      _count: {
        select: { articles: true },
      },
    },
    orderBy: { updatedAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#111827] dark:text-[#F9FAFB] flex items-center gap-2.5">
            <UserCheck className="h-6 w-6 text-[#6B7280] dark:text-[#A1A1AA]" />
            Authors & Reviewers CMS
          </h1>
          <p className="mt-1 text-sm text-[#6B7280] dark:text-[#A1A1AA] leading-relaxed">
            Manage author profiles, credentials, expertise tags, social links, and Person JSON-LD schemas synced automatically to sitemap.xml.
          </p>
        </div>

        <Link
          href="/admin/authors/new"
          className="inline-flex items-center gap-2 rounded-full bg-[#111827] hover:bg-[#1F2937] dark:bg-white dark:hover:bg-[#E5E7EB] px-5 py-2.5 text-xs font-semibold text-white dark:text-[#111827] shadow-xs transition-all shrink-0"
        >
          <Plus className="h-4 w-4" />
          New author
        </Link>
      </div>

      {authors.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] p-14 text-center space-y-3">
          <UserCheck className="h-9 w-9 text-[#9CA3AF] mx-auto" />
          <h2 className="text-base font-bold text-[#111827] dark:text-[#F9FAFB]">
            No authors added yet
          </h2>
          <p className="text-xs text-[#6B7280] dark:text-[#A1A1AA] max-w-md mx-auto">
            Create an author profile with email, expertise, bio, and social profiles to assign to research articles.
          </p>
          <div className="pt-2">
            <Link
              href="/admin/authors/new"
              className="inline-flex items-center gap-2 rounded-full bg-[#111827] dark:bg-white px-5 py-2 text-xs font-semibold text-white dark:text-[#111827]"
            >
              Add first author
            </Link>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] overflow-x-auto shadow-xs">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F9FAFB] dark:bg-[#18181B] border-b border-[#E5E7EB] dark:border-[#27272A] text-[#6B7280] dark:text-[#A1A1AA] text-xs font-semibold">
              <tr>
                <th className="px-5 py-3.5">Author</th>
                <th className="px-5 py-3.5">Email</th>
                <th className="px-5 py-3.5">Expert In</th>
                <th className="px-5 py-3.5">Articles</th>
                <th className="px-5 py-3.5">Updated</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB] dark:divide-[#27272A] text-xs">
              {authors.map((author) => (
                <tr
                  key={author.id}
                  className="hover:bg-[#F9FAFB] dark:hover:bg-[#18181B]/60 transition-colors"
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full overflow-hidden border border-[#E5E7EB] dark:border-[#27272A] bg-[#F3F4F6] dark:bg-[#18181B] flex items-center justify-center shrink-0">
                        {author.avatarUrl ? (
                          <img
                            src={author.avatarUrl}
                            alt={author.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <span className="font-bold text-[#6B7280]">
                            {author.name.slice(0, 1).toUpperCase()}
                          </span>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-[#111827] dark:text-[#F9FAFB] text-sm truncate">
                          {author.name}
                        </p>
                        <p className="font-mono text-[11px] text-[#6B7280] dark:text-[#A1A1AA]">
                          /authors/{author.slug}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-[#4B5563] dark:text-[#D4D4D8]">
                    <span className="inline-flex items-center gap-1.5">
                      <Mail className="h-3.5 w-3.5 text-[#9CA3AF]" />
                      {author.email}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-[#4B5563] dark:text-[#D4D4D8] max-w-xs truncate">
                    {author.expertise || "General Nutrition"}
                  </td>
                  <td className="px-5 py-4 font-mono text-[#111827] dark:text-[#F9FAFB] font-semibold">
                    {author._count.articles}
                  </td>
                  <td className="px-5 py-4 text-[#6B7280] dark:text-[#A1A1AA]">
                    {formatDate(author.updatedAt)}
                  </td>
                  <td className="px-5 py-4 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <Link
                        href={`/authors/${author.slug}`}
                        target="_blank"
                        className="p-2 rounded-full text-[#6B7280] hover:text-[#111827] dark:hover:text-white hover:bg-[#F3F4F6] dark:hover:bg-[#27272A]"
                        title="View public profile"
                      >
                        <ExternalLink className="h-4 w-4" />
                      </Link>
                      <Link
                        href={`/admin/authors/${author.id}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F3F4F6] dark:bg-[#18181B] hover:bg-[#E5E7EB] dark:hover:bg-[#27272A] text-[#111827] dark:text-[#F9FAFB] font-semibold"
                      >
                        <FileEdit className="h-3.5 w-3.5" />
                        Edit
                      </Link>
                      <DeleteAuthorButton id={author.id} name={author.name} />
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
