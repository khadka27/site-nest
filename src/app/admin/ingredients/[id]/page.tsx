import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import ArticleCmsForm from "@/components/admin/ArticleCmsForm";
import type { ArticleKeyPoint, HeroStyle } from "@/lib/articles";

export default async function EditAdminIngredientPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const [ingredient, authors] = await Promise.all([
    prisma.ingredient.findUnique({ where: { id } }),
    prisma.author.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true, expertise: true },
    }),
  ]);

  if (!ingredient) {
    notFound();
  }

  return (
    <ArticleCmsForm
      mode="edit"
      entityType="ingredient"
      authors={authors}
      initialData={{
        id: ingredient.id,
        title: ingredient.title,
        slug: ingredient.slug,
        description: ingredient.description || "",
        content: ingredient.content,
        heroStyle: (ingredient.heroStyle as HeroStyle) || "editorial-split",
        heroImage: ingredient.heroImage || "",
        coverImage: ingredient.coverImage || "",
        keyPoints: Array.isArray(ingredient.keyPoints)
          ? (ingredient.keyPoints as unknown as ArticleKeyPoint[])
          : [],
        category: ingredient.category || "",
        published: ingredient.published,
        authorProfileId: ingredient.authorProfileId || "",
        updatedAt: ingredient.updatedAt.toISOString(),
      }}
    />
  );
}
