import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  FlaskConical,
  Package,
  ShieldCheck,
} from "lucide-react";

export interface RelatedLinkCardItem {
  id: string;
  title: string;
  href: string;
  description?: string | null;
  meta?: string | null;
  badge?: string | null;
  imageUrl?: string | null;
}

export function RelatedContentSection({
  heading,
  viewAllHref,
  viewAllLabel = "View all",
  kind,
  items,
}: {
  heading: string;
  viewAllHref: string;
  viewAllLabel?: string;
  kind: "product" | "ingredient" | "article";
  items: RelatedLinkCardItem[];
}) {
  if (items.length === 0) return null;

  const Icon =
    kind === "product"
      ? Package
      : kind === "ingredient"
        ? FlaskConical
        : BookOpen;

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#111827] dark:text-[#F9FAFB] flex items-center gap-2">
          <Icon className="h-5 w-5 text-[#14532D] dark:text-[#84CC16]" />
          <span>{heading}</span>
        </h2>
        <Link
          href={viewAllHref}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#14532D] dark:text-[#84CC16] hover:underline"
        >
          <span>{viewAllLabel}</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {items.map((item) => (
          <Link
            key={item.id}
            href={item.href}
            className="group rounded-2xl border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] p-5 flex flex-col justify-between gap-4 hover:border-[#D1D5DB] dark:hover:border-[#3F3F46] transition-all"
          >
            <div className="space-y-3">
              {item.imageUrl && (
                <div className="aspect-[16/10] w-full overflow-hidden rounded-xl bg-[#F3F4F6] dark:bg-[#18181B]">
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </div>
              )}
              <div className="flex items-center justify-between gap-2 text-[11px]">
                {item.badge && (
                  <span className="font-semibold text-[#14532D] dark:text-[#84CC16]">
                    {item.badge}
                  </span>
                )}
                {item.meta && (
                  <span className="text-[#6B7280] dark:text-[#A1A1AA]">
                    {item.meta}
                  </span>
                )}
              </div>
              <h3 className="text-base font-bold text-[#111827] dark:text-[#F9FAFB] leading-snug group-hover:underline underline-offset-4">
                {item.title}
              </h3>
              {item.description && (
                <p className="text-xs sm:text-sm text-[#6B7280] dark:text-[#A1A1AA] line-clamp-2 leading-relaxed">
                  {item.description}
                </p>
              )}
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#111827] dark:text-[#F9FAFB]">
              <span>Read dossier</span>
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}

export function EditorialPolicyBanner({
  updatedAtLabel,
  reviewerName,
  reviewerSlug,
  reviewerExpertise,
}: {
  updatedAtLabel: string;
  reviewerName?: string | null;
  reviewerSlug?: string | null;
  reviewerExpertise?: string | null;
}) {
  return (
    <section className="rounded-3xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#121214] p-6 sm:p-7 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm sm:text-base font-bold text-[#111827] dark:text-[#F9FAFB] flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-[#14532D] dark:text-[#84CC16]" />
          <span>Editorial Review &amp; Regulatory Integrity</span>
        </h2>
        <span className="text-xs text-[#6B7280] dark:text-[#A1A1AA]">
          Last reviewed {updatedAtLabel}
        </span>
      </div>

      <p className="text-xs sm:text-sm text-[#4B5563] dark:text-[#A1A1AA] leading-relaxed">
        Top Supplements Online distinguishes scientific mechanistic research from authorized commercial health claims under European Regulation (EC) No 1924/2006. Nutritional monographs are reviewed for factual accuracy, batch purity transparency, and non-diagnostic educational clarity.
      </p>

      <div className="pt-2 border-t border-[#E5E7EB] dark:border-[#27272A] flex flex-wrap items-center justify-between gap-3 text-xs">
        <div>
          {reviewerName ? (
            <span className="text-[#6B7280] dark:text-[#A1A1AA]">
              Reviewed by{" "}
              {reviewerSlug ? (
                <Link
                  href={`/authors/${reviewerSlug}`}
                  className="font-semibold text-[#111827] dark:text-[#F9FAFB] underline underline-offset-2"
                >
                  {reviewerName}
                </Link>
              ) : (
                <strong className="text-[#111827] dark:text-[#F9FAFB]">
                  {reviewerName}
                </strong>
              )}
              {reviewerExpertise ? ` · ${reviewerExpertise}` : ""}
            </span>
          ) : (
            <span className="text-[#6B7280] dark:text-[#A1A1AA]">
              Editorial &amp; Quality Assurance Board - Top Supplements Online
            </span>
          )}
        </div>
        <div className="flex items-center gap-4">
          <Link href="/about" className="font-semibold text-[#111827] dark:text-[#F9FAFB] hover:underline">
            Quality Standards
          </Link>
          <Link href="/contact" className="font-semibold text-[#111827] dark:text-[#F9FAFB] hover:underline">
            Request Batch COA
          </Link>
        </div>
      </div>
    </section>
  );
}
