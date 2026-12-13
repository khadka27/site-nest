import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import AuthorCmsForm from "@/components/admin/AuthorCmsForm";
import { normalizeSocialLinks } from "@/lib/seo";

export default async function EditAuthorPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const author = await prisma.author.findUnique({ where: { id } });

  if (!author) {
    notFound();
  }

  return (
    <AuthorCmsForm
      mode="edit"
      initialData={{
        id: author.id,
        name: author.name,
        slug: author.slug,
        email: author.email,
        expertise: author.expertise || "",
        bio: author.bio || "",
        avatarUrl: author.avatarUrl || "",
        socialLinks: normalizeSocialLinks(author.socialLinks),
      }}
    />
  );
}
