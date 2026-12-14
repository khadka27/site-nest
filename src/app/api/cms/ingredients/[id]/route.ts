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
  const ingredient = await prisma.ingredient.findFirst({
    where: {
      OR: [{ id }, { slug: id }],
    },
    include: {
      author: { select: { name: true, email: true } },
      authorProfile: true,
    },
  });

  if (!ingredient) {
    return NextResponse.json({ error: "Ingredient not found" }, { status: 404 });
  }

  return NextResponse.json({ ingredient });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { session, errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    const existing = await prisma.ingredient.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Ingredient not found" }, { status: 404 });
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
        const conflict = await prisma.ingredient.findUnique({ where: { slug: cleanSlug } });
        if (conflict) {
          return NextResponse.json(
            { error: `Slug "${cleanSlug}" is already in use` },
            { status: 409 }
          );
        }
      }
    }

    const nextContent = typeof content === "string" ? content : existing.content;

    const ingredient = await prisma.ingredient.update({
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
      action: "INGREDIENT_UPDATED",
      metadata: {
        ingredientId: ingredient.id,
        slug: ingredient.slug,
        published: ingredient.published,
      },
    });

    revalidateSeoPaths([
      "/ingredients",
      `/ingredients/${existing.slug}`,
      `/ingredients/${ingredient.slug}`,
      "/authors",
    ]);

    return NextResponse.json({ ingredient });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to update ingredient";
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
  const existing = await prisma.ingredient.findUnique({
    where: { id },
    select: { slug: true },
  });
  await prisma.ingredient.delete({ where: { id } });

  await logActivity({
    userId: session.userId,
    action: "INGREDIENT_DELETED",
    metadata: { ingredientId: id, slug: existing?.slug },
  });

  revalidateSeoPaths([
    "/ingredients",
    ...(existing?.slug ? [`/ingredients/${existing.slug}`] : []),
    "/authors",
  ]);
  return NextResponse.json({ success: true });
}
