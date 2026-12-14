"use client";

import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ChevronDown,
  FlaskConical,
  RotateCcw,
  Search,
  X,
} from "lucide-react";
import { getSubdomainHost } from "@/lib/domain";
import { NotchedShowcaseCard } from "@/components/ui/notched-showcase-card";

interface Category {
  id: string;
  name: string;
  slug: string;
  _count?: { websites: number };
}

interface Product {
  id: string;
  name: string;
  slug: string;
  subdomain: string;
  description: string | null;
  imageUrl: string | null;
  updatedAt: string | Date;
  category: {
    id: string;
    name: string;
    slug: string;
  } | null;
  deployments?: {
    version: number;
    fileSize: number | null;
  }[];
}

interface ProductsCatalogViewProps {
  products: Product[];
  categories: Category[];
  initialSearch?: string;
  initialCategory?: string;
}

type SortOption = "recent" | "alpha-asc" | "alpha-desc";

export default function ProductsCatalogView({
  products,
  categories,
  initialSearch = "",
  initialCategory = "",
}: ProductsCatalogViewProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [searchTerm, setSearchTerm] = useState(initialSearch);
  const [activeCategory, setActiveCategory] = useState(initialCategory);
  const [sortBy, setSortBy] = useState<SortOption>("recent");

  const syncUrl = (nextSearch: string, nextCategory: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (nextSearch.trim()) {
      params.set("search", nextSearch.trim());
    } else {
      params.delete("search");
    }
    if (nextCategory) {
      params.set("category", nextCategory);
    } else {
      params.delete("category");
    }
    const qs = params.toString();
    router.push(qs ? `/products?${qs}` : "/products");
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    syncUrl(searchTerm, activeCategory);
  };

  const handleCategorySelect = (categorySlug: string) => {
    setActiveCategory(categorySlug);
    syncUrl(searchTerm, categorySlug);
  };

  const clearFilters = () => {
    setSearchTerm("");
    setActiveCategory("");
    router.push("/products");
  };

  const filteredProducts = useMemo(() => {
    let result = [...products];

    if (activeCategory) {
      result = result.filter((p) => p.category?.slug === activeCategory);
    }

    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase().trim();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.subdomain.toLowerCase().includes(q) ||
          (p.description && p.description.toLowerCase().includes(q)) ||
          (p.category && p.category.name.toLowerCase().includes(q))
      );
    }

    if (sortBy === "alpha-asc") {
      result.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortBy === "alpha-desc") {
      result.sort((a, b) => b.name.localeCompare(a.name));
    } else {
      result.sort(
        (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
      );
    }

    return result;
  }, [products, activeCategory, searchTerm, sortBy]);

  const activeCategoryName = categories.find((c) => c.slug === activeCategory)?.name;
  const hasFilters = Boolean(activeCategory || searchTerm.trim());

  return (
    <div className="space-y-10 pb-8">
      {/* Editorial Masthead */}
      <header className="border-b border-[#E5E7EB] dark:border-[#27272A] pb-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-[-0.025em] text-[#111827] dark:text-[#F9FAFB] leading-[1.12]">
              Formulations &amp; research microsites
            </h1>
            <p className="text-sm sm:text-base text-[#6B7280] dark:text-[#A1A1AA] leading-relaxed max-w-[60ch]">
              Browse active botanical formulations from Top Supplements Online. Each entry pairs assay documentation with its own dedicated product microsite.
            </p>
          </div>

          <form onSubmit={handleSearchSubmit} className="w-full lg:w-[360px] shrink-0">
            <label htmlFor="catalog-search" className="sr-only">
              Search formulations
            </label>
            <div className="relative flex items-center">
              <Search className="h-4 w-4 text-[#9CA3AF] absolute left-3.5 pointer-events-none" />
              <input
                id="catalog-search"
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by compound or subdomain..."
                className="w-full h-11 pl-10 pr-20 rounded-xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#121214] text-sm text-[#111827] dark:text-[#F9FAFB] placeholder-[#9CA3AF] focus:bg-white dark:focus:bg-[#18181B] focus:border-[#111827] dark:focus:border-[#52525B] focus:outline-none transition-colors"
              />
              {searchTerm ? (
                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm("");
                    syncUrl("", activeCategory);
                  }}
                  aria-label="Clear search"
                  className="absolute right-16 p-1 text-[#9CA3AF] hover:text-[#111827] dark:hover:text-white cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              ) : null}
              <button
                type="submit"
                className="absolute right-1.5 h-8 px-3.5 rounded-lg bg-[#111827] hover:bg-[#1F2937] dark:bg-[#F9FAFB] dark:hover:bg-[#E5E7EB] text-white dark:text-[#111827] text-xs font-semibold transition-colors cursor-pointer"
              >
                Find
              </button>
            </div>
          </form>
        </div>

        {/* Category Strip & Sort Controls */}
        <div className="mt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <nav
            aria-label="Product categories"
            className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar"
          >
            <button
              type="button"
              onClick={() => handleCategorySelect("")}
              className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                !activeCategory
                  ? "bg-[#111827] text-white dark:bg-[#F9FAFB] dark:text-[#111827]"
                  : "text-[#6B7280] dark:text-[#A1A1AA] hover:text-[#111827] dark:hover:text-white hover:bg-[#F3F4F6] dark:hover:bg-[#18181B]"
              }`}
            >
              <span>All formulations</span>
              <span className="opacity-65 tabular-nums">{products.length}</span>
            </button>

            {categories.map((c) => {
              const count = c._count?.websites ?? 0;
              const selected = activeCategory === c.slug;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => handleCategorySelect(c.slug)}
                  className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                    selected
                      ? "bg-[#111827] text-white dark:bg-[#F9FAFB] dark:text-[#111827]"
                      : "text-[#6B7280] dark:text-[#A1A1AA] hover:text-[#111827] dark:hover:text-white hover:bg-[#F3F4F6] dark:hover:bg-[#18181B]"
                  }`}
                >
                  <span>{c.name}</span>
                  {count > 0 && <span className="opacity-65 tabular-nums">{count}</span>}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
            <span className="text-xs text-[#6B7280] dark:text-[#A1A1AA] tabular-nums">
              {filteredProducts.length}{" "}
              {filteredProducts.length === 1 ? "formulation" : "formulations"}
              {activeCategoryName ? ` in ${activeCategoryName}` : ""}
            </span>

            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#111827] dark:text-[#F9FAFB] hover:underline cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                Reset
              </button>
            )}

            <div className="relative">
              <select
                aria-label="Sort formulations"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="appearance-none h-8 pl-3 pr-8 rounded-lg border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] text-xs font-medium text-[#111827] dark:text-[#F9FAFB] focus:border-[#111827] dark:focus:border-[#52525B] focus:outline-none cursor-pointer"
              >
                <option value="recent">Recently updated</option>
                <option value="alpha-asc">Name (A–Z)</option>
                <option value="alpha-desc">Name (Z–A)</option>
              </select>
              <ChevronDown className="h-3.5 w-3.5 text-[#9CA3AF] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>
        </div>
      </header>

      {/* Catalog Grid */}
      {filteredProducts.length === 0 ? (
        <div className="border border-[#E5E7EB] dark:border-[#27272A] rounded-2xl py-20 px-6 text-center space-y-4">
          <FlaskConical className="h-8 w-8 text-[#9CA3AF] mx-auto" />
          <div className="space-y-1.5">
            <h2 className="text-base font-semibold text-[#111827] dark:text-[#F9FAFB]">
              No matching formulations
            </h2>
            <p className="text-sm text-[#6B7280] dark:text-[#A1A1AA] max-w-md mx-auto">
              Nothing in the active catalog matches your current filter or search term.
            </p>
          </div>
          <button
            type="button"
            onClick={clearFilters}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#111827] dark:bg-[#F9FAFB] text-white dark:text-[#111827] px-5 py-2 text-xs font-semibold cursor-pointer"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-10">
          {filteredProducts.map((product) => {
            const latestVersion = product.deployments?.[0]?.version;
            const host = getSubdomainHost(product.subdomain);
            const updatedYear = String(new Date(product.updatedAt).getUTCFullYear());
            const tags = [
              product.category?.name || "Botanical",
              latestVersion ? `v${latestVersion}` : "",
            ].filter(Boolean);

            return (
              <NotchedShowcaseCard
                key={product.id}
                href={`/products/${product.slug}`}
                title={product.name}
                description={product.description}
                imageUrl={product.imageUrl}
                topBadge={updatedYear}
                tags={tags}
                fallbackKind="package"
                liveSite={{
                  href: `/s/${product.subdomain}`,
                  label: host,
                }}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
