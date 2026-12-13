import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/permissions";
import { slugify } from "@/lib/utils";
import { estimateReadTime } from "@/lib/articles";
import { logActivity } from "@/lib/activity";
import { revalidateSeoPaths } from "@/lib/seo";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const article = await prisma.article.findFirst({
    where: {
      OR: [{ id }, { slug: id }],
    },
    include: {
      author: { select: { name: true, email: true } },
      authorProfile: true,
    },
  });

  if (!article) {
    return NextResponse.json({ error: "Article not found" }, { status: 404 });
  }

  return NextResponse.json({ article });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { session, errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    const existing = await prisma.article.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Article not found" }, { status: 404 });
    }

    const body = await req.json();
    const {
      title,
      slug,
      description,
      content,
      heroStyle,
      heroImage,
      coverImage,
      keyPoints,
      category,
      published,
      authorProfileId,
    } = body;

    let cleanSlug = existing.slug;
    if (slug && typeof slug === "string" && slug.trim()) {
      cleanSlug = slugify(slug);
      if (cleanSlug !== existing.slug) {
        const conflict = await prisma.article.findUnique({ where: { slug: cleanSlug } });
        if (conflict) {
          return NextResponse.json(
            { error: `Slug "${cleanSlug}" is already in use` },
            { status: 409 }
          );
        }
      }
    }

    const nextContent = typeof content === "string" ? content : existing.content;

    const article = await prisma.article.update({
      where: { id },
      data: {
        ...(title !== undefined && { title: String(title).trim() }),
        slug: cleanSlug,
        ...(description !== undefined && { description: description ? String(description).trim() : null }),
        ...(content !== undefined && {
          content: nextContent,
          readTime: estimateReadTime(nextContent),
        }),
        ...(heroStyle !== undefined && { heroStyle }),
        ...(heroImage !== undefined && { heroImage: heroImage || null }),
        ...(coverImage !== undefined && { coverImage: coverImage || null }),
        ...(keyPoints !== undefined && { keyPoints: Array.isArray(keyPoints) ? keyPoints : [] }),
        ...(category !== undefined && { category: category ? String(category).trim() : null }),
        ...(published !== undefined && { published: Boolean(published) }),
        ...(authorProfileId !== undefined && { authorProfileId: authorProfileId || null }),
      },
    });

    await logActivity({
      userId: session.userId,
      action: "ARTICLE_UPDATED",
      metadata: {
        articleId: article.id,
        slug: article.slug,
        published: article.published,
      },
    });

    revalidateSeoPaths([
      "/articles",
      `/articles/${existing.slug}`,
      `/articles/${article.slug}`,
      "/authors",
    ]);

    return NextResponse.json({ article });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to update article";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { session, errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  const { id } = await context.params;
  const existing = await prisma.article.findUnique({
    where: { id },
    select: { slug: true },
  });
  await prisma.article.delete({ where: { id } });

  await logActivity({
    userId: session.userId,
    action: "ARTICLE_DELETED",
    metadata: { articleId: id, slug: existing?.slug },
  });

  revalidateSeoPaths([
    "/articles",
    ...(existing?.slug ? [`/articles/${existing.slug}`] : []),
    "/authors",
  ]);
  return NextResponse.json({ success: true });
}
