import Link from "next/link";
import { ArrowUpRight, BookOpen, FlaskConical, Package } from "lucide-react";

export interface NotchedShowcaseCardProps {
  href: string;
  title: string;
  description?: string | null;
  imageUrl?: string | null;
  topBadge?: string | null;
  tags?: string[];
  fallbackKind?: "flask" | "book" | "package";
  liveSite?: {
    href: string;
    label: string;
  };
}

export function NotchedShowcaseCard({
  href,
  title,
  description,
  imageUrl,
  topBadge,
  tags = [],
  fallbackKind = "flask",
  liveSite,
}: NotchedShowcaseCardProps) {
  const FallbackIcon =
    fallbackKind === "book"
      ? BookOpen
      : fallbackKind === "package"
      ? Package
      : FlaskConical;

  const mediaBlock = (
    <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[26px] bg-[#F3F4F6] dark:bg-[#18181B]">
      {imageUrl ? (
        <img
          src={imageUrl}
          alt={title}
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
        />
      ) : (
        <div className="h-full w-full flex items-center justify-center text-[#9CA3AF]">
          <FallbackIcon className="h-10 w-10 opacity-45" />
        </div>
      )}

      {/* Top-Center Floating Pill */}
      {topBadge && (
        <span className="absolute top-3.5 left-1/2 -translate-x-1/2 z-10 rounded-full bg-black/50 backdrop-blur-md border border-white/15 px-3 py-1 text-[11px] font-medium text-white shadow-xs whitespace-nowrap">
          {topBadge}
        </span>
      )}

      {/* Concave Inverted Cutout Corner (bottom-right) */}
      <div
        aria-hidden="true"
        className="absolute bottom-0 right-0 z-10 h-[70px] w-[70px] rounded-tl-[28px] bg-white dark:bg-[#09090B] flex items-end justify-end transition-colors duration-200"
      >
        <svg
          viewBox="0 0 24 24"
          className="absolute -top-6 right-0 h-6 w-6 fill-white dark:fill-[#09090B] transition-colors duration-200 pointer-events-none"
        >
          <path d="M24 24 L0 24 A24 24 0 0 0 24 0 Z" />
        </svg>

        <svg
          viewBox="0 0 24 24"
          className="absolute bottom-0 -left-6 h-6 w-6 fill-white dark:fill-[#09090B] transition-colors duration-200 pointer-events-none"
        >
          <path d="M24 24 L0 24 A24 24 0 0 0 24 0 Z" />
        </svg>

        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#F3F4F6] text-[#111827] dark:bg-[#222225] dark:text-[#F9FAFB] transition-all duration-300 group-hover:bg-[#DF844B] group-hover:text-[#09090B] group-hover:scale-105 shadow-xs">
          <ArrowUpRight className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </span>
      </div>
    </div>
  );

  const chipsBlock = (tags.length > 0 || liveSite) && (
    <div className="pt-3 flex flex-wrap items-center gap-2">
      {tags.slice(0, 3).map((tag) => (
        <span
          key={tag}
          className="rounded-md bg-[#F3F4F6] dark:bg-[#18181B] border border-[#E5E7EB] dark:border-[#27272A] px-2.5 py-1 text-[10px] font-semibold tracking-wider uppercase text-[#4B5563] dark:text-[#A1A1AA]"
        >
          {tag}
        </span>
      ))}
      {liveSite && (
        <a
          href={liveSite.href}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 rounded-md bg-[#F3F4F6] dark:bg-[#18181B] border border-[#E5E7EB] dark:border-[#27272A] px-2.5 py-1 text-[10px] font-semibold tracking-wide text-[#111827] dark:text-[#D4D4D8] hover:border-[#D1D5DB] dark:hover:border-[#52525B] transition-colors min-w-0"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[#10B981] shrink-0" />
          <span className="truncate max-w-[190px]">{liveSite.label}</span>
          <ArrowUpRight className="h-3 w-3 shrink-0" />
        </a>
      )}
    </div>
  );

  if (liveSite) {
    return (
      <article className="group flex flex-col">
        <Link href={href} className="block focus:outline-none">
          {mediaBlock}
        </Link>
        <div className="pt-5 space-y-2.5 flex-1 flex flex-col justify-between">
          <div className="space-y-2">
            <h3 className="text-lg sm:text-xl font-bold tracking-tight text-[#111827] dark:text-[#F9FAFB] leading-snug">
              <Link href={href} className="hover:opacity-80 transition-opacity">
                {title}
              </Link>
            </h3>
            {description && (
              <p className="text-sm text-[#6B7280] dark:text-[#A1A1AA] leading-relaxed line-clamp-3">
                {description}
              </p>
            )}
          </div>
          {chipsBlock}
        </div>
      </article>
    );
  }

  return (
    <Link href={href} className="group flex flex-col focus:outline-none">
      {mediaBlock}
      <div className="pt-5 space-y-2.5 flex-1 flex flex-col justify-between">
        <div className="space-y-2">
          <h3 className="text-lg sm:text-xl font-bold tracking-tight text-[#111827] dark:text-[#F9FAFB] leading-snug group-hover:opacity-85 transition-opacity">
            {title}
          </h3>
          {description && (
            <p className="text-sm text-[#6B7280] dark:text-[#A1A1AA] leading-relaxed line-clamp-3">
              {description}
            </p>
          )}
        </div>
        {chipsBlock}
      </div>
    </Link>
  );
}

export default NotchedShowcaseCard;
