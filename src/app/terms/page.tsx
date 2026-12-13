import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { SITE_DOMAIN } from "@/lib/domain";

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-white dark:bg-[#09090B] text-[#111827] dark:text-[#F9FAFB] flex flex-col font-sans transition-colors duration-200">
      <Navbar />

      <main className="flex-1 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-8 w-full">
        <div className="space-y-2 border-b border-[#E5E7EB] dark:border-[#27272A] pb-6">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#111827] dark:text-[#F9FAFB]">Terms of Service</h1>
          <p className="text-xs text-[#6B7280] dark:text-[#A1A1AA]">Last updated: December 2026</p>
        </div>

        <section className="space-y-2 max-w-prose">
          <h2 className="text-lg font-bold text-[#111827] dark:text-[#F9FAFB]">1. Permitted Content</h2>
          <p className="text-sm text-[#4B5563] dark:text-[#A1A1AA] leading-relaxed">
            SiteNest provides static website hosting. Publishers are responsible for all content, images, scripts, and media uploaded, ensuring compliance with intellectual property and safety standards.
          </p>
        </section>

        <section className="space-y-2 max-w-prose">
          <h2 className="text-lg font-bold text-[#111827] dark:text-[#F9FAFB]">2. Execution of Server-Side Code</h2>
          <p className="text-sm text-[#4B5563] dark:text-[#A1A1AA] leading-relaxed">
            SiteNest only serves static client-side files (HTML, CSS, JS, WebP, fonts). Server-side executables (.php, .sh, .exe, .py) are rejected automatically during validation.
          </p>
        </section>

        <section className="space-y-2 max-w-prose">
          <h2 className="text-lg font-bold text-[#111827] dark:text-[#F9FAFB]">3. Subdomain Ownership</h2>
          <p className="text-sm text-[#4B5563] dark:text-[#A1A1AA] leading-relaxed">
            Subdomains (*.{SITE_DOMAIN}) remain managed by SiteNest and are allocated to approved product microsites on a conditional basis.
          </p>
        </section>
      </main>

      <Footer />
    </div>
  );
}
