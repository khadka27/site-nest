import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/permissions";
import { slugify } from "@/lib/utils";
import { logActivity } from "@/lib/activity";
import { normalizeSocialLinks, revalidateSeoPaths } from "@/lib/seo";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const author = await prisma.author.findFirst({
    where: { OR: [{ id }, { slug: id }] },
    include: {
      articles: {
        where: { published: true },
        orderBy: { updatedAt: "desc" },
        select: {
          id: true,
          title: true,
          slug: true,
          description: true,
          coverImage: true,
          category: true,
          readTime: true,
          updatedAt: true,
        },
      },
    },
  });

  if (!author) {
    return NextResponse.json({ error: "Author not found" }, { status: 404 });
  }

  return NextResponse.json({ author });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { session, errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    const existing = await prisma.author.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Author not found" }, { status: 404 });
    }

    const body = await req.json();
    const { name, slug, email, bio, expertise, avatarUrl, socialLinks } = body;

    let cleanSlug = existing.slug;
    if (slug && typeof slug === "string" && slug.trim()) {
      cleanSlug = slugify(slug);
      if (cleanSlug !== existing.slug) {
        const conflict = await prisma.author.findUnique({ where: { slug: cleanSlug } });
        if (conflict) {
          return NextResponse.json(
            { error: `Slug "${cleanSlug}" is already in use` },
            { status: 409 }
          );
        }
      }
    }

    let cleanEmail = existing.email;
    if (email && typeof email === "string" && email.trim()) {
      cleanEmail = email.trim().toLowerCase();
      if (!cleanEmail.includes("@")) {
        return NextResponse.json({ error: "Valid email is required" }, { status: 400 });
      }
      if (cleanEmail !== existing.email) {
        const conflict = await prisma.author.findUnique({ where: { email: cleanEmail } });
        if (conflict) {
          return NextResponse.json(
            { error: `Email "${cleanEmail}" is already registered` },
            { status: 409 }
          );
        }
      }
    }

    const author = await prisma.author.update({
      where: { id },
      data: {
        ...(name !== undefined && { name: String(name).trim() }),
        slug: cleanSlug,
        email: cleanEmail,
        ...(bio !== undefined && { bio: bio ? String(bio).trim() : null }),
        ...(expertise !== undefined && { expertise: expertise ? String(expertise).trim() : null }),
        ...(avatarUrl !== undefined && { avatarUrl: avatarUrl || null }),
        ...(socialLinks !== undefined && {
          socialLinks: normalizeSocialLinks(socialLinks) as Prisma.InputJsonValue,
        }),
      },
    });

    await logActivity({
      userId: session.userId,
      action: "AUTHOR_UPDATED",
      metadata: { authorId: author.id, slug: author.slug },
    });

    revalidateSeoPaths([
      "/authors",
      `/authors/${existing.slug}`,
      `/authors/${author.slug}`,
      "/articles",
    ]);

    return NextResponse.json({ author });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to update author";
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
  const existing = await prisma.author.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Author not found" }, { status: 404 });
  }

  await prisma.author.delete({ where: { id } });

  await logActivity({
    userId: session.userId,
    action: "AUTHOR_DELETED",
    metadata: { authorId: id, slug: existing.slug },
  });

  revalidateSeoPaths(["/authors", `/authors/${existing.slug}`, "/articles"]);

  return NextResponse.json({ success: true });
}
