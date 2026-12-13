import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-white dark:bg-[#09090B] text-[#111827] dark:text-[#F9FAFB] flex flex-col font-sans transition-colors duration-200">
      <Navbar />

      <main className="flex-1 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-8 w-full">
        <div className="space-y-2 border-b border-[#E5E7EB] dark:border-[#27272A] pb-6">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#111827] dark:text-[#F9FAFB]">Privacy Policy</h1>
          <p className="text-xs text-[#6B7280] dark:text-[#A1A1AA]">Last updated: December 2026</p>
        </div>

        <section className="space-y-2 max-w-prose">
          <h2 className="text-lg font-bold text-[#111827] dark:text-[#F9FAFB]">1. Information We Collect</h2>
          <p className="text-sm text-[#4B5563] dark:text-[#A1A1AA] leading-relaxed">
            We collect account registration data (name, email address, hashed credentials) and product metadata required to provision and route static subdomains.
          </p>
        </section>

        <section className="space-y-2 max-w-prose">
          <h2 className="text-lg font-bold text-[#111827] dark:text-[#F9FAFB]">2. Storage and Data Retention</h2>
          <p className="text-sm text-[#4B5563] dark:text-[#A1A1AA] leading-relaxed">
            Uploaded ZIP archives and extracted release files are retained in isolated directories. Administrators can remove any microsite and its associated assets at any time.
          </p>
        </section>

        <section className="space-y-2 max-w-prose">
          <h2 className="text-lg font-bold text-[#111827] dark:text-[#F9FAFB]">3. Session Security</h2>
          <p className="text-sm text-[#4B5563] dark:text-[#A1A1AA] leading-relaxed">
            Authentication sessions use secure, HTTP-only JWT cookies strictly isolated from static product subdomains.
          </p>
        </section>
      </main>

      <Footer />
    </div>
  );
}
