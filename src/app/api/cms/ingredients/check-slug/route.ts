import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/utils";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const rawSlug = searchParams.get("slug") || "";
  const excludeId = searchParams.get("excludeId") || "";

  const normalizedSlug = slugify(rawSlug);
  if (!normalizedSlug) {
    return NextResponse.json({
      available: false,
      normalizedSlug: "",
      reason: "Enter a valid URL slug",
    });
  }

  const conflict = await prisma.ingredient.findFirst({
    where: {
      slug: normalizedSlug,
      ...(excludeId ? { id: { not: excludeId } } : {}),
    },
    select: { id: true },
  });

  if (!conflict) {
    return NextResponse.json({
      available: true,
      normalizedSlug,
    });
  }

  let counter = 2;
  let suggestedSlug = `${normalizedSlug}-${counter}`;
  while (
    await prisma.ingredient.findFirst({
      where: {
        slug: suggestedSlug,
        ...(excludeId ? { id: { not: excludeId } } : {}),
      },
      select: { id: true },
    })
  ) {
    counter++;
    suggestedSlug = `${normalizedSlug}-${counter}`;
  }

  return NextResponse.json({
    available: false,
    normalizedSlug,
    suggestedSlug,
    reason: `Slug "${normalizedSlug}" is already in use`,
  });
}
