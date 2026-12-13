import Link from "next/link";
import { redirect } from "next/navigation";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { isAdmin } from "@/lib/permissions";
import { normalizeSocialLinks } from "@/lib/seo";
import { Mail, Award, BookOpen, ArrowUpRight, Users } from "lucide-react";

export const metadata = {
  title: "Authors & Clinical Reviewers — SiteNest Botanicals",
  description:
    "Meet our nutritional biochemists, formulation researchers, and editorial reviewers behind every monograph on SiteNest Botanicals.",
};

export default async function AuthorsDirectoryPage() {
  const session = await getSession();
  if (session && isAdmin(session.role)) {
    redirect("/admin");
  }

  const authors = await prisma.author.findMany({
    include: {
      _count: {
        select: { articles: { where: { published: true } } },
      },
    },
    orderBy: { name: "asc" },
  });

  return (
    <div className="min-h-screen bg-white dark:bg-[#09090B] text-[#111827] dark:text-[#F9FAFB] flex flex-col font-sans transition-colors duration-200">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-12">
        <div className="border-b border-[#E5E7EB] dark:border-[#27272A] pb-8 space-y-3 max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#121214] px-3.5 py-1 text-xs font-semibold text-[#4B5563] dark:text-[#D4D4D8]">
            <Users className="h-3.5 w-3.5 text-[#10B981]" />
            <span>Scientific & Editorial Board</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#111827] dark:text-[#F9FAFB]">
            Research Authors & Experts
          </h1>
          <p className="text-sm sm:text-base text-[#6B7280] dark:text-[#A1A1AA] leading-relaxed">
            Every monograph and formulation analysis on TopSupplementsOnline is authored and peer-checked by specialists in biochemistry, pharmacognosy, and clinical nutrition.
          </p>
        </div>

        {authors.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#121214] p-16 text-center space-y-3">
            <Users className="h-10 w-10 text-[#9CA3AF] mx-auto" />
            <h2 className="text-lg font-bold text-[#111827] dark:text-[#F9FAFB]">
              No author profiles published yet
            </h2>
            <p className="text-sm text-[#6B7280] dark:text-[#A1A1AA]">
              Check back soon for contributor biographies and research credentials.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {authors.map((author) => {
              const socials = normalizeSocialLinks(author.socialLinks);
              const expertiseList = (author.expertise || "")
                .split(/[,;|]/)
                .map((s) => s.trim())
                .filter(Boolean);

              return (
                <div
                  key={author.id}
                  className="rounded-3xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#121214] p-6 flex flex-col justify-between gap-5 hover:border-[#D1D5DB] dark:hover:border-[#3F3F46] transition-all"
                >
                  <div className="space-y-4">
                    <div className="flex items-center gap-4">
                      <div className="h-16 w-16 rounded-2xl overflow-hidden border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#18181B] flex items-center justify-center shrink-0">
                        {author.avatarUrl ? (
                          <img
                            src={author.avatarUrl}
                            alt={author.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <span className="text-xl font-bold text-[#6B7280]">
                            {author.name.slice(0, 1).toUpperCase()}
                          </span>
                        )}
                      </div>
                      <div className="min-w-0">
                        <Link
                          href={`/authors/${author.slug}`}
                          className="text-lg font-bold text-[#111827] dark:text-[#F9FAFB] hover:underline underline-offset-4 block truncate"
                        >
                          {author.name}
                        </Link>
                        <a
                          href={`mailto:${author.email}`}
                          className="inline-flex items-center gap-1.5 text-xs text-[#6B7280] dark:text-[#A1A1AA] hover:text-[#111827] dark:hover:text-white truncate max-w-full"
                        >
                          <Mail className="h-3 w-3 shrink-0" />
                          <span className="truncate">{author.email}</span>
                        </a>
                      </div>
                    </div>

                    {expertiseList.length > 0 && (
                      <div className="space-y-1.5">
                        <p className="text-[11px] font-semibold text-[#6B7280] dark:text-[#A1A1AA] flex items-center gap-1">
                          <Award className="h-3 w-3 text-[#10B981]" />
                          Expert in
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {expertiseList.map((tag) => (
                            <span
                              key={tag}
                              className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-white dark:bg-[#18181B] border border-[#E5E7EB] dark:border-[#27272A] text-[#111827] dark:text-[#F9FAFB]"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {author.bio && (
                      <p className="text-xs sm:text-sm text-[#4B5563] dark:text-[#A1A1AA] leading-relaxed line-clamp-3">
                        {author.bio}
                      </p>
                    )}

                    {Object.keys(socials).length > 0 && (
                      <div className="flex flex-wrap gap-2 pt-1">
                        {Object.entries(socials).map(([platform, url]) => (
                          <a
                            key={platform}
                            href={url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 rounded-full border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#18181B] px-2.5 py-1 text-[11px] font-semibold capitalize text-[#4B5563] dark:text-[#D4D4D8] hover:text-[#111827] dark:hover:text-white"
                          >
                            {platform}
                            <ArrowUpRight className="h-3 w-3" />
                          </a>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="pt-4 border-t border-[#E5E7EB] dark:border-[#27272A] flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-1.5 text-[#6B7280] dark:text-[#A1A1AA]">
                      <BookOpen className="h-3.5 w-3.5" />
                      {author._count.articles} published{" "}
                      {author._count.articles === 1 ? "article" : "articles"}
                    </span>
                    <Link
                      href={`/authors/${author.slug}`}
                      className="inline-flex items-center gap-1 rounded-full bg-[#111827] dark:bg-white text-white dark:text-[#111827] px-4 py-1.5 font-semibold hover:opacity-90"
                    >
                      View profile
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
