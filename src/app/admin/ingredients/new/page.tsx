import { prisma } from "@/lib/prisma";
import ArticleCmsForm from "@/components/admin/ArticleCmsForm";

export default async function NewAdminIngredientPage() {
  const authors = await prisma.author.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true, expertise: true },
  });

  return <ArticleCmsForm mode="create" entityType="ingredient" authors={authors} />;
}
