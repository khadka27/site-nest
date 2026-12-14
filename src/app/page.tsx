import { redirect } from "next/navigation";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import HeroSection41, {
  type MenuData,
} from "@/components/ui/shadcn-studio-hero-section-41";
import HomePageView, {
  type HomeArticleItem,
  type HomeAuthorItem,
  type HomeCategoryItem,
  type HomeIngredientItem,
  type HomeProductItem,
} from "@/components/home/HomePageView";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { isAdmin } from "@/lib/permissions";
import { estimateReadTime } from "@/lib/articles";
import { SITE_DOMAIN, SITE_URL } from "@/lib/domain";

export const metadata = {
  title: "Buy Supplements Online Europe | Top Supplements Online",
  description:
    "Shop sports nutrition, chelated minerals, vitamins, and botanical wellness supplements online. Discover lab-verified formulations with European regional guidance.",
  alternates: {
    canonical: "/",
  },
};

export default async function HomePage() {
  const session = await getSession();
  if (session && isAdmin(session.role)) {
    redirect("/admin");
  }

  const [products, categories, articles, ingredients, authors, leadAuthor] = await Promise.all([
    prisma.website.findMany({
      where: { status: "LIVE" },
      take: 6,
      orderBy: { updatedAt: "desc" },
      include: {
        category: true,
        deployments: {
          where: { status: "LIVE" },
          orderBy: { version: "desc" },
          take: 1,
          select: { version: true },
        },
      },
    }),
    prisma.category.findMany({
      include: {
        _count: { select: { websites: { where: { status: "LIVE" } } } },
      },
      orderBy: { name: "asc" },
    }),
    prisma.article.findMany({
      where: { published: true },
      take: 3,
      orderBy: { updatedAt: "desc" },
      include: {
        author: { select: { name: true } },
        authorProfile: { select: { name: true, slug: true } },
      },
    }),
    prisma.ingredient.findMany({
      where: { published: true },
      take: 3,
      orderBy: { updatedAt: "desc" },
    }),
    prisma.author.findMany({
      take: 3,
      orderBy: { name: "asc" },
    }),
    prisma.author.findFirst({
      orderBy: { createdAt: "asc" },
    }),
  ]);

  const fallbackImgs = [
    "/uploads/products/magnesium.webp",
    "/uploads/products/cordyceps.webp",
    "/uploads/products/collagen.webp",
    "/uploads/products/nootropics.webp",
  ];

  const heroProducts: MenuData[] = products
    .filter((p) => Boolean(p.imageUrl) || Boolean(p.description))
    .slice(0, 5)
    .map((p, idx) => ({
      id: p.id,
      title: p.name,
      category: p.category?.name || "Bioactive Formula",
      href: `/products/${p.slug}`,
      img: p.imageUrl || fallbackImgs[idx % fallbackImgs.length],
      imgAlt: p.name,
      userAvatar: leadAuthor?.avatarUrl || p.imageUrl || fallbackImgs[0],
      userName: leadAuthor?.name || "Top Supplements Lab",
      userComment:
        p.description ||
        `Third-party chromatography verified ${p.name} with dedicated research microsite.`,
    }));

  const homeProducts: HomeProductItem[] = products.map((p) => ({
    id: p.id,
    name: p.name,
    slug: p.slug,
    subdomain: p.subdomain,
    description: p.description,
    imageUrl: p.imageUrl,
    updatedAtYear: String(new Date(p.updatedAt).getUTCFullYear()),
    categoryName: p.category?.name ?? null,
    latestVersion: p.deployments[0]?.version ?? null,
  }));

  const homeCategories: HomeCategoryItem[] = categories.map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    description: c.description,
    count: c._count.websites,
  }));

  const homeArticles: HomeArticleItem[] = articles.map((a) => ({
    id: a.id,
    title: a.title,
    slug: a.slug,
    description: a.description,
    category: a.category,
    readTime: a.readTime || estimateReadTime(a.content),
    imageUrl: a.coverImage || a.heroImage,
    updatedAtYear: String(new Date(a.updatedAt).getUTCFullYear()),
    authorName: a.authorProfile?.name ?? a.author?.name ?? null,
    authorSlug: a.authorProfile?.slug ?? null,
  }));

  const homeIngredients: HomeIngredientItem[] = ingredients.map((ing) => ({
    id: ing.id,
    title: ing.title,
    slug: ing.slug,
    description: ing.description,
    category: ing.category,
    imageUrl: ing.coverImage || ing.heroImage,
  }));

  const homeAuthors: HomeAuthorItem[] = authors.map((au) => ({
    id: au.id,
    name: au.name,
    slug: au.slug,
    expertise: au.expertise,
    bio: au.bio,
    avatarUrl: au.avatarUrl,
  }));

  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Top Supplements Online",
    url: SITE_URL,
    logo: `${SITE_URL}/favicon.ico`,
    email: `hello@${SITE_DOMAIN}`,
    areaServed: ["FR", "DE", "ES", "NL", "IT", "PL", "BE", "AT", "IE"],
  };

  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Top Supplements Online",
    url: SITE_URL,
    potentialAction: {
      "@type": "SearchAction",
      target: `${SITE_URL}/products?search={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };

  return (
    <div className="min-h-screen bg-white dark:bg-[#09090B] text-[#111827] dark:text-[#F9FAFB] flex flex-col font-sans transition-colors duration-200">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([organizationSchema, websiteSchema]).replace(/</g, "\\u003c"),
        }}
      />
      <Navbar />
      <main className="flex-1">
        <HomePageView
          products={homeProducts}
          categories={homeCategories}
          articles={homeArticles}
          ingredients={homeIngredients}
          authors={homeAuthors}
          heroMenuData={heroProducts}
        />
      </main>
      <Footer />
    </div>
  );
}
