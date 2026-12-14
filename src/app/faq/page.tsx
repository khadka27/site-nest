import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { getSubdomainHost } from "@/lib/domain";

export default function FAQPage() {
  const faqs = [
    {
      q: "What is Top Supplements Online?",
      a: "Top Supplements Online is a curated showcase and product microsite platform. Administrators deploy static HTML, CSS, JavaScript, and WebP assets to dedicated subdomains for public inspection and discovery.",
    },
    {
      q: "How can I explore and inspect the products in the catalog?",
      a: "Click Lab Specs on any product card to view batch metrics and a sandboxed live preview, or click Visit Site to open the dedicated subdomain directly in a new tab.",
    },
    {
      q: "Why are product microsites built as static bundles?",
      a: "Static sites built with semantic HTML, CSS, and WebP imagery deliver maximum speed, accessibility, and resilience with zero runtime database overhead.",
    },
    {
      q: "How are subdomains assigned and routed?",
      a: `Each approved product receives a dedicated subdomain (such as ${getSubdomainHost("collagen")}) served cleanly over edge routing.`,
    },
    {
      q: "Who manages and publishes products to Top Supplements Online?",
      a: "Publishing and version rollbacks are managed exclusively by platform administrators inside the protected Control Center.",
    },
  ];

  return (
    <div className="min-h-screen bg-white dark:bg-[#09090B] text-[#111827] dark:text-[#F9FAFB] flex flex-col font-sans transition-colors duration-200">
      <Navbar />

      <main className="flex-1 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-10 w-full">
        <div className="space-y-3">
          <h1 className="text-4xl font-extrabold tracking-tight text-[#111827] dark:text-[#F9FAFB]">
            Frequently Asked Questions
          </h1>
          <p className="text-sm sm:text-base text-[#6B7280] dark:text-[#A1A1AA] leading-relaxed">
            Answers about our botanical supplement catalog, dedicated subdomains, and lab verification standards.
          </p>
        </div>

        <div className="space-y-4">
          {faqs.map((f, i) => (
            <div key={i} className="rounded-2xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#121214] p-6 space-y-2">
              <h2 className="font-bold text-[#111827] dark:text-[#F9FAFB] text-base">{f.q}</h2>
              <p className="text-sm text-[#4B5563] dark:text-[#A1A1AA] leading-relaxed max-w-prose">{f.a}</p>
            </div>
          ))}
        </div>
      </main>

      <Footer />
    </div>
  );
}
