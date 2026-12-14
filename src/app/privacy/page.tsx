import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { SITE_DOMAIN } from "@/lib/domain";

export const metadata = {
  title: "Privacy Policy — Top Supplements Online",
  description:
    "How Top Supplements Online handles contact inquiries, research newsletter requests, essential preferences, and GDPR/CCPA data rights.",
  alternates: {
    canonical: "/privacy",
  },
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-white dark:bg-[#09090B] text-[#111827] dark:text-[#F9FAFB] flex flex-col font-sans transition-colors duration-200">
      <Navbar />

      <main className="flex-1 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-8 w-full">
        <div className="space-y-2 border-b border-[#E5E7EB] dark:border-[#27272A] pb-6">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#111827] dark:text-[#F9FAFB]">
            Privacy Policy
          </h1>
          <p className="text-xs text-[#6B7280] dark:text-[#A1A1AA]">
            Last updated: December 2026 · Data Controller: Top Supplements Online ({SITE_DOMAIN})
          </p>
        </div>

        <section className="space-y-2 max-w-prose">
          <h2 className="text-lg font-bold text-[#111827] dark:text-[#F9FAFB]">
            1. Information You Provide
          </h2>
          <p className="text-sm text-[#4B5563] dark:text-[#A1A1AA] leading-relaxed">
            When you submit a formulation question, batch Certificate of Analysis (COA) request, practitioner wholesale inquiry, or research newsletter signup on Top Supplements Online, we collect only the name, email address, and message details you voluntarily enter.
          </p>
        </section>

        <section className="space-y-2 max-w-prose">
          <h2 className="text-lg font-bold text-[#111827] dark:text-[#F9FAFB]">
            2. Cookies &amp; Local Preferences
          </h2>
          <p className="text-sm text-[#4B5563] dark:text-[#A1A1AA] leading-relaxed">
            Our storefront uses minimal local storage solely to remember your light or dark theme selection and essential HTTP-only authentication cookies for authorized contributors. We do not deploy invasive cross-site behavioral ad trackers across public product microsites.
          </p>
        </section>

        <section className="space-y-2 max-w-prose">
          <h2 className="text-lg font-bold text-[#111827] dark:text-[#F9FAFB]">
            3. How We Use &amp; Retain Data
          </h2>
          <p className="text-sm text-[#4B5563] dark:text-[#A1A1AA] leading-relaxed">
            Contact details are used exclusively to respond to product, laboratory verification, and partnership requests, or to deliver updates you explicitly opted into. We never sell or rent personal information to third-party brokers. Inquiry records are retained only as long as necessary to fulfill support obligations and statutory compliance.
          </p>
        </section>

        <section className="space-y-2 max-w-prose">
          <h2 className="text-lg font-bold text-[#111827] dark:text-[#F9FAFB]">
            4. European (GDPR) &amp; Regional Privacy Rights
          </h2>
          <p className="text-sm text-[#4B5563] dark:text-[#A1A1AA] leading-relaxed">
            Visitors in the European Economic Area (EEA), UK, and eligible jurisdictions have the right to access, correct, export, restrict, or request deletion of personal data we hold, as well as the right to withdraw consent at any time. To exercise these rights, contact{" "}
            <a
              href={`mailto:privacy@${SITE_DOMAIN}`}
              className="font-semibold text-[#111827] dark:text-white underline underline-offset-2"
            >
              privacy@{SITE_DOMAIN}
            </a>{" "}
            or visit our{" "}
            <Link
              href="/contact"
              className="font-semibold text-[#111827] dark:text-white underline underline-offset-2"
            >
              Contact page
            </Link>
            .
          </p>
        </section>
      </main>

      <Footer />
    </div>
  );
}
