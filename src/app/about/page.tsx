import { redirect } from "next/navigation";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import AboutPageView, {
  type AboutAuthorCard,
} from "@/components/about/AboutPageView";
import { getSession } from "@/lib/auth";
import { isAdmin } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import { normalizeSocialLinks } from "@/lib/seo";

export const metadata = {
  title: "About Us — Top Supplements Online",
  description:
    "Discover the story, clinical nutrition mission, core values, timeline, and scientific research team behind Top Supplements Online.",
  alternates: {
    canonical: "/about",
  },
};

export default async function AboutPage() {
  const session = await getSession();
  if (session && isAdmin(session.role)) {
    redirect("/admin");
  }

  const [liveProducts, publishedArticles, publishedIngredients, authorsCount, authors] =
    await Promise.all([
      prisma.website.count({ where: { status: "LIVE" } }),
      prisma.article.count({ where: { published: true } }),
      prisma.ingredient.count({ where: { published: true } }),
      prisma.author.count(),
      prisma.author.findMany({
        take: 6,
        orderBy: { name: "asc" },
        include: {
          _count: {
            select: { articles: { where: { published: true } } },
          },
        },
      }),
    ]);

  const mappedAuthors: AboutAuthorCard[] = authors.map((a) => {
    const cleanSocials = normalizeSocialLinks(a.socialLinks);
    return {
      id: a.id,
      name: a.name,
      slug: a.slug,
      email: a.email,
      expertise: a.expertise,
      bio: a.bio,
      avatarUrl: a.avatarUrl,
      socials: {
        twitter: cleanSocials.twitter,
        linkedin: cleanSocials.linkedin,
        website: cleanSocials.website,
      },
      articlesCount: a._count.articles,
    };
  });

  return (
    <div className="min-h-screen bg-white dark:bg-[#09090B] text-[#111827] dark:text-[#F9FAFB] flex flex-col font-sans transition-colors duration-200">
      <Navbar />
      <main className="flex-1 w-full">
        <AboutPageView
          stats={{
            liveProducts,
            publishedMonographs: publishedArticles + publishedIngredients,
            authorsCount,
          }}
          authors={mappedAuthors}
        />
      </main>
      <Footer />
    </div>
  );
}
