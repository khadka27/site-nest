import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { SITE_DOMAIN } from "@/lib/domain";

export const metadata = {
  title: "Terms of Use & Supplement Disclosures - Top Supplements Online",
  description:
    "Terms governing product dossiers, food supplement disclaimers, regional EU/international availability, and intellectual property for Top Supplements Online.",
  alternates: {
    canonical: "/terms",
  },
};

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-white dark:bg-[#09090B] text-[#111827] dark:text-[#F9FAFB] flex flex-col font-sans transition-colors duration-200">
      <Navbar />

      <main className="flex-1 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-8 w-full">
        <div className="space-y-2 border-b border-[#E5E7EB] dark:border-[#27272A] pb-6">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#111827] dark:text-[#F9FAFB]">
            Terms of Use
          </h1>
          <p className="text-xs text-[#6B7280] dark:text-[#A1A1AA]">
            Last updated: December 2026 · Top Supplements Online ({SITE_DOMAIN})
          </p>
        </div>

        <section className="space-y-2 max-w-prose">
          <h2 className="text-lg font-bold text-[#111827] dark:text-[#F9FAFB]">
            1. Nutritional &amp; Medical Disclaimer
          </h2>
          <p className="text-sm text-[#4B5563] dark:text-[#A1A1AA] leading-relaxed">
            Product dossiers, ingredient monographs, and research articles published on Top Supplements Online are provided strictly for informational and nutritional education purposes. Dietary food supplements are not intended to diagnose, treat, cure, or prevent any disease, nor should they substitute for a varied, balanced diet and professional medical advice.
          </p>
        </section>

        <section className="space-y-2 max-w-prose">
          <h2 className="text-lg font-bold text-[#111827] dark:text-[#F9FAFB]">
            2. Regional &amp; EU Novel Food Availability
          </h2>
          <p className="text-sm text-[#4B5563] dark:text-[#A1A1AA] leading-relaxed">
            Botanical supplement regulations vary across countries, including under European Union Regulation (EC) No 1924/2006 and Novel Food Regulation (EU) 2015/2283. Formulations such as standardized <em>Cordyceps militaris</em> extracts are intended solely for jurisdictions where they are legally permitted and are not offered for commercial placement inside restricted EU territories without regulatory clearance.
          </p>
        </section>

        <section className="space-y-2 max-w-prose">
          <h2 className="text-lg font-bold text-[#111827] dark:text-[#F9FAFB]">
            3. Product Dossiers, Subdomains &amp; Quality Verification
          </h2>
          <p className="text-sm text-[#4B5563] dark:text-[#A1A1AA] leading-relaxed">
            Each active formulation maintains an official specification page on www.{SITE_DOMAIN} alongside its supporting subdomain research microsite (*.{SITE_DOMAIN}). Batch-specific Certificates of Analysis (COA), shipping eligibility, and partner fulfillment terms can be requested directly through{" "}
            <Link
              href="/contact"
              className="font-semibold text-[#111827] dark:text-white underline underline-offset-2"
            >
              our advisory desk
            </Link>{" "}
            or by emailing quality@{SITE_DOMAIN}.
          </p>
        </section>

        <section className="space-y-2 max-w-prose">
          <h2 className="text-lg font-bold text-[#111827] dark:text-[#F9FAFB]">
            4. Intellectual Property
          </h2>
          <p className="text-sm text-[#4B5563] dark:text-[#A1A1AA] leading-relaxed">
            All clinical monographs, product visuals, trademarks, and documentation published on {SITE_DOMAIN} and *.{SITE_DOMAIN} belong to Top Supplements Online and may not be republished or distributed commercially without prior written consent.
          </p>
        </section>
      </main>

      <Footer />
    </div>
  );
}
