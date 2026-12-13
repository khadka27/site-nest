import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import ArticleCmsForm from "@/components/admin/ArticleCmsForm";
import type { ArticleKeyPoint, HeroStyle } from "@/lib/articles";

export default async function EditAdminArticlePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const [article, authors] = await Promise.all([
    prisma.article.findUnique({ where: { id } }),
    prisma.author.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true, expertise: true },
    }),
  ]);

  if (!article) {
    notFound();
  }

  return (
    <ArticleCmsForm
      mode="edit"
      authors={authors}
      initialData={{
        id: article.id,
        title: article.title,
        slug: article.slug,
        description: article.description || "",
        content: article.content,
        heroStyle: (article.heroStyle as HeroStyle) || "editorial-split",
        heroImage: article.heroImage || "",
        coverImage: article.coverImage || "",
        keyPoints: Array.isArray(article.keyPoints)
          ? (article.keyPoints as unknown as ArticleKeyPoint[])
          : [],
        category: article.category || "",
        published: article.published,
        authorProfileId: article.authorProfileId || "",
        updatedAt: article.updatedAt.toISOString(),
      }}
    />
  );
}
