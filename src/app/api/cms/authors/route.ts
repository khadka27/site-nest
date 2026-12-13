import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/permissions";
import { slugify } from "@/lib/utils";
import { logActivity } from "@/lib/activity";
import { normalizeSocialLinks, revalidateSeoPaths } from "@/lib/seo";

export async function GET() {
  const authors = await prisma.author.findMany({
    include: {
      _count: {
        select: { articles: { where: { published: true } } },
      },
    },
    orderBy: { name: "asc" },
  });

  return NextResponse.json({ authors });
}

export async function POST(req: NextRequest) {
  const { session, errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const { name, slug, email, bio, expertise, avatarUrl, socialLinks } = body;

    if (!name || typeof name !== "string" || !name.trim()) {
      return NextResponse.json({ error: "Author name is required" }, { status: 400 });
    }
    if (!email || typeof email !== "string" || !email.includes("@")) {
      return NextResponse.json({ error: "A valid author email is required" }, { status: 400 });
    }

    const cleanSlug = slug ? slugify(slug) : slugify(name);
    if (!cleanSlug) {
      return NextResponse.json({ error: "A valid author slug is required" }, { status: 400 });
    }

    const cleanEmail = email.trim().toLowerCase();

    const conflict = await prisma.author.findFirst({
      where: {
        OR: [{ slug: cleanSlug }, { email: cleanEmail }],
      },
    });

    if (conflict) {
      return NextResponse.json(
        {
          error:
            conflict.slug === cleanSlug
              ? `Author slug "${cleanSlug}" already exists`
              : `Author email "${cleanEmail}" is already registered`,
        },
        { status: 409 }
      );
    }

    const author = await prisma.author.create({
      data: {
        name: name.trim(),
        slug: cleanSlug,
        email: cleanEmail,
        bio: bio?.trim() || null,
        expertise: expertise?.trim() || null,
        avatarUrl: avatarUrl || null,
        socialLinks: normalizeSocialLinks(socialLinks) as Prisma.InputJsonValue,
      },
    });

    await logActivity({
      userId: session.userId,
      action: "AUTHOR_CREATED",
      metadata: { authorId: author.id, slug: author.slug, email: author.email },
    });

    revalidateSeoPaths(["/authors", `/authors/${author.slug}`]);

    return NextResponse.json({ author }, { status: 201 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to create author";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
