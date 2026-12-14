import { redirect } from "next/navigation";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { getSession } from "@/lib/auth";
import { isAdmin } from "@/lib/permissions";
import { getSubdomainHost } from "@/lib/domain";
import { Leaf, ShieldCheck, Zap, Globe, Award } from "lucide-react";

export const metadata = {
  title: "Botanical Philosophy & Purity Standards - SiteNest Botanicals",
  description:
    "Learn about our botanical extraction philosophy, clean sourcing commitments, and our standard of deploying an independent research microsite for every product.",
};

export default async function AboutPage() {
  const session = await getSession();
  if (session && isAdmin(session.role)) {
    redirect("/admin");
  }

  return (
    <div className="min-h-screen bg-white dark:bg-[#09090B] text-[#111827] dark:text-[#F9FAFB] flex flex-col font-sans transition-colors duration-200">
      <Navbar />

      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">
        {/* Intro */}
        <div className="space-y-4 max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#121214] px-3.5 py-1 text-xs font-semibold text-[#4B5563] dark:text-[#D4D4D8]">
            <Leaf className="h-3.5 w-3.5 text-[#10B981]" />
            <span>Bioactive purity and scientific extraction</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-[#111827] dark:text-[#F9FAFB]">
            The SiteNest Botanical Standard
          </h1>
          <p className="text-base sm:text-lg text-[#4B5563] dark:text-[#A1A1AA] leading-relaxed">
            SiteNest Botanicals was founded on a straightforward premise: clinical botanical formulations deserve full transparency. Rather than burying ingredient dossiers behind generic marketing claims, every product is published with its own dedicated research microsite on an isolated subdomain.
          </p>
        </div>

        {/* 4 Core Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-3xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#121214] p-6 space-y-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#111827] text-white dark:bg-white dark:text-[#111827]">
              <Leaf className="h-5 w-5" />
            </div>
            <h2 className="font-bold text-[#111827] dark:text-[#F9FAFB] text-base">Wild-Harvested & Organic Sourcing</h2>
            <p className="text-sm text-[#6B7280] dark:text-[#A1A1AA] leading-relaxed">
              We partner with sustainable organic growers and ethical wild-harvesters, gathering raw botanicals at peak seasonal potency from native terroirs.
            </p>
          </div>

          <div className="rounded-3xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#121214] p-6 space-y-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#111827] text-white dark:bg-white dark:text-[#111827]">
              <Zap className="h-5 w-5" />
            </div>
            <h2 className="font-bold text-[#111827] dark:text-[#F9FAFB] text-base">Supercritical CO2 Extraction</h2>
            <p className="text-sm text-[#6B7280] dark:text-[#A1A1AA] leading-relaxed">
              We avoid harsh petroleum-based solvents. Temperature-controlled supercritical CO2 and pure water extraction protect delicate phytonutrients.
            </p>
          </div>

          <div className="rounded-3xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#121214] p-6 space-y-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#111827] text-white dark:bg-white dark:text-[#111827]">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <h2 className="font-bold text-[#111827] dark:text-[#F9FAFB] text-base">Independent Triple-Batch Testing</h2>
            <p className="text-sm text-[#6B7280] dark:text-[#A1A1AA] leading-relaxed">
              Every production lot undergoes independent third-party laboratory screening for heavy metals, pesticide residues, microbial purity, and active assays.
            </p>
          </div>

          <div className="rounded-3xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#121214] p-6 space-y-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#111827] text-white dark:bg-white dark:text-[#111827]">
              <Globe className="h-5 w-5" />
            </div>
            <h2 className="font-bold text-[#111827] dark:text-[#F9FAFB] text-base">Dedicated Product Subdomains</h2>
            <p className="text-sm text-[#6B7280] dark:text-[#A1A1AA] leading-relaxed">
              Each formulation (such as {getSubdomainHost("collagen")} or {getSubdomainHost("magnesium")}) has an isolated research site detailing trials, COA batch records, and dosing.
            </p>
          </div>
        </div>

        {/* Curation & Quality Standards */}
        <div className="rounded-3xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#18181B] dark:bg-[#121214] text-white p-8 space-y-4">
          <h2 className="text-xl font-bold flex items-center gap-2.5">
            <Award className="h-5 w-5 text-[#10B981]" />
            cGMP Laboratory Quality Commitment
          </h2>
          <p className="text-sm text-gray-300 leading-relaxed max-w-2xl">
            All SiteNest Botanical formulas are manufactured in registered facilities adhering to Current Good Manufacturing Practices (cGMP) under 21 CFR Part 111. We never include synthetic flow agents, silicon dioxide, magnesium stearate, artificial colorings, or GMOs.
          </p>
        </div>
      </main>

      <Footer />
    </div>
  );
}
