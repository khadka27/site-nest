import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/permissions";
import { slugify } from "@/lib/utils";
import { estimateReadTime } from "@/lib/articles";
import { logActivity } from "@/lib/activity";
import { revalidateSeoPaths } from "@/lib/seo";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const onlyPublished = searchParams.get("published") === "true";

  const ingredients = await prisma.ingredient.findMany({
    where: onlyPublished ? { published: true } : undefined,
    include: {
      author: { select: { name: true, email: true } },
      authorProfile: {
        select: {
          id: true,
          name: true,
          slug: true,
          email: true,
          expertise: true,
          avatarUrl: true,
        },
      },
    },
    orderBy: { updatedAt: "desc" },
  });

  return NextResponse.json({ ingredients });
}

export async function POST(req: NextRequest) {
  const { session, errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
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

    if (!title || typeof title !== "string" || !title.trim()) {
      return NextResponse.json({ error: "Ingredient title is required" }, { status: 400 });
    }

    const cleanSlug = slug ? slugify(slug) : slugify(title);
    if (!cleanSlug) {
      return NextResponse.json({ error: "A valid slug is required" }, { status: 400 });
    }

    const existing = await prisma.ingredient.findUnique({ where: { slug: cleanSlug } });
    if (existing) {
      return NextResponse.json(
        { error: `An ingredient with slug "${cleanSlug}" already exists` },
        { status: 409 }
      );
    }

    const htmlContent = typeof content === "string" ? content : "";
    const ingredient = await prisma.ingredient.create({
      data: {
        title: title.trim(),
        slug: cleanSlug,
        description: description?.trim() || null,
        content: htmlContent,
        heroStyle: heroStyle || "editorial-split",
        heroImage: heroImage || null,
        coverImage: coverImage || null,
        keyPoints: Array.isArray(keyPoints) ? keyPoints : [],
        category: category?.trim() || "Active Botanicals",
        readTime: estimateReadTime(htmlContent),
        published: Boolean(published),
        authorId: session.userId || null,
        authorProfileId: authorProfileId || null,
      },
    });

    await logActivity({
      userId: session.userId,
      action: "INGREDIENT_CREATED",
      metadata: {
        ingredientId: ingredient.id,
        slug: ingredient.slug,
        published: ingredient.published,
      },
    });

    revalidateSeoPaths(["/ingredients", `/ingredients/${ingredient.slug}`, "/authors"]);

    return NextResponse.json({ ingredient }, { status: 201 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to create ingredient";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
