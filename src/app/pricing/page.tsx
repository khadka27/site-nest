import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Link from "next/link";
import { Check } from "lucide-react";
import { SITE_DOMAIN } from "@/lib/domain";

export default function PricingPage() {
  const plans = [
    {
      name: "Free Starter",
      price: "$0",
      period: "forever",
      description: "For personal portfolios and lightweight product previews.",
      features: [
        "Up to 3 active websites",
        `Dedicated *.${SITE_DOMAIN} subdomains`,
        "100MB total storage",
        "1-click version rollbacks",
        "Community support",
      ],
      popular: false,
      cta: "Explore catalog",
      ctaHref: "/products",
    },
    {
      name: "Pro Creator",
      price: "$12",
      period: "per month",
      description: "Ideal for brands, formulators, and product microsites.",
      features: [
        "Unlimited hosted microsites",
        "Custom domain mapping",
        "10GB high-speed storage",
        "Automatic WebP image optimization",
        "Full release history & rollback",
        "Priority build queue",
      ],
      popular: true,
      cta: "Explore catalog",
      ctaHref: "/products",
    },
    {
      name: "Business Fleet",
      price: "$49",
      period: "per month",
      description: "For larger teams managing high-volume product catalogs.",
      features: [
        "Everything in Pro",
        "Unlimited team members",
        "100GB dedicated storage",
        "Wildcard SSL certificates",
        "Audit activity logs",
        "Priority support",
      ],
      popular: false,
      cta: "Contact team",
      ctaHref: "/contact",
    },
  ];

  return (
    <div className="min-h-screen bg-white dark:bg-[#09090B] text-[#111827] dark:text-[#F9FAFB] flex flex-col font-sans transition-colors duration-200">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-14 w-full">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-[#111827] dark:text-[#F9FAFB]">
            Simple, predictable pricing
          </h1>
          <p className="text-base text-[#6B7280] dark:text-[#A1A1AA] leading-relaxed">
            Publish static microsites cleanly and scale storage as your catalog grows.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {plans.map((p, idx) => (
            <div
              key={idx}
              className={`rounded-3xl border p-8 flex flex-col justify-between relative ${
                p.popular
                  ? "border-[#111827] dark:border-white bg-white dark:bg-[#121214] shadow-md"
                  : "border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#121214]"
              }`}
            >
              {p.popular && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[#111827] text-white dark:bg-white dark:text-[#111827] text-xs font-semibold px-3.5 py-0.5 rounded-full">
                  Recommended
                </span>
              )}

              <div className="space-y-4">
                <div>
                  <h2 className="text-lg font-bold text-[#111827] dark:text-[#F9FAFB]">{p.name}</h2>
                  <p className="text-xs text-[#6B7280] dark:text-[#A1A1AA] mt-1 leading-relaxed">{p.description}</p>
                </div>

                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-extrabold text-[#111827] dark:text-[#F9FAFB]">{p.price}</span>
                  <span className="text-xs text-[#6B7280] dark:text-[#A1A1AA]">/{p.period}</span>
                </div>

                <ul className="space-y-2.5 pt-4 border-t border-[#E5E7EB] dark:border-[#27272A] text-sm text-[#4B5563] dark:text-[#D4D4D8]">
                  {p.features.map((f, fIdx) => (
                    <li key={fIdx} className="flex items-center gap-2.5 text-xs">
                      <Check className="h-4 w-4 text-[#10B981] shrink-0" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-8">
                <Link
                  href={p.ctaHref}
                  className={`w-full inline-flex items-center justify-center rounded-full py-2.5 text-xs font-semibold transition-all ${
                    p.popular
                      ? "bg-[#111827] hover:bg-[#1F2937] text-white dark:bg-white dark:text-[#111827] dark:hover:bg-[#E5E7EB]"
                      : "bg-white dark:bg-[#18181B] text-[#111827] dark:text-[#F9FAFB] hover:bg-[#F3F4F6] dark:hover:bg-[#27272A] border border-[#E5E7EB] dark:border-[#27272A]"
                  }`}
                >
                  {p.cta}
                </Link>
              </div>
            </div>
          ))}
        </div>
      </main>

      <Footer />
    </div>
  );
}
