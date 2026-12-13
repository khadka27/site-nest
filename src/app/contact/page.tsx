"use client";

import { useState } from "react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import CustomSelect from "@/components/ui/CustomSelect";
import { SITE_DOMAIN } from "@/lib/domain";
import { Send, CheckCircle2, Leaf, ShieldCheck, MapPin } from "lucide-react";

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const [inquiryType, setInquiryType] = useState("general");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-white dark:bg-[#09090B] text-[#111827] dark:text-[#F9FAFB] flex flex-col font-sans transition-colors duration-200">
      <Navbar />

      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12 w-full">
        <div className="text-center space-y-4 max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#121214] px-3.5 py-1 text-xs font-semibold text-[#4B5563] dark:text-[#D4D4D8]">
            <Leaf className="h-3.5 w-3.5 text-[#10B981]" />
            <span>Botanical advisory & clinical liaison</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-[#111827] dark:text-[#F9FAFB]">
            Contact SiteNest Botanicals
          </h1>
          <p className="text-sm sm:text-base text-[#6B7280] dark:text-[#A1A1AA] leading-relaxed">
            Questions about botanical sourcing, batch Certificates of Analysis (COA), or practitioner dispensing? Reach our scientific team directly.
          </p>
        </div>

        {/* 3 Contact Info Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="rounded-3xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#121214] p-6 space-y-2 text-center">
            <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-[#111827] text-white dark:bg-white dark:text-[#111827]">
              <Leaf className="h-5 w-5" />
            </div>
            <h2 className="font-bold text-sm text-[#111827] dark:text-[#F9FAFB]">Clinical Formulations</h2>
            <p className="text-xs text-[#6B7280] dark:text-[#A1A1AA] font-mono">
              formulations@{SITE_DOMAIN}
            </p>
          </div>

          <div className="rounded-3xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#121214] p-6 space-y-2 text-center">
            <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-[#111827] text-white dark:bg-white dark:text-[#111827]">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <h2 className="font-bold text-sm text-[#111827] dark:text-[#F9FAFB]">COA & Lab Records</h2>
            <p className="text-xs text-[#6B7280] dark:text-[#A1A1AA] font-mono">
              quality@{SITE_DOMAIN}
            </p>
          </div>

          <div className="rounded-3xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#121214] p-6 space-y-2 text-center">
            <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-[#111827] text-white dark:bg-white dark:text-[#111827]">
              <MapPin className="h-5 w-5" />
            </div>
            <h2 className="font-bold text-sm text-[#111827] dark:text-[#F9FAFB]">Formulation Lab</h2>
            <p className="text-xs text-[#6B7280] dark:text-[#A1A1AA]">
              San Francisco, CA & Boulder, CO
            </p>
          </div>
        </div>

        {/* Inquiry Form */}
        {submitted ? (
          <div className="rounded-3xl border border-[#10B981]/30 bg-[#F9FAFB] dark:bg-[#121214] p-10 text-center space-y-4 max-w-xl mx-auto">
            <CheckCircle2 className="h-12 w-12 text-[#10B981] mx-auto" />
            <h3 className="text-xl font-bold text-[#111827] dark:text-[#F9FAFB]">Inquiry Sent</h3>
            <p className="text-sm text-[#6B7280] dark:text-[#A1A1AA] leading-relaxed">
              Our clinical advisory and laboratory team will review your request and respond within 24 hours.
            </p>
            <button
              onClick={() => setSubmitted(false)}
              className="mt-2 text-xs font-semibold text-[#111827] dark:text-white underline cursor-pointer"
            >
              Send another message
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="rounded-3xl border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] p-6 sm:p-8 space-y-6 shadow-xs max-w-2xl mx-auto">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#111827] dark:text-[#F9FAFB]">Your name *</label>
                <input
                  type="text"
                  required
                  placeholder="Dr. Jordan Ellis"
                  className="w-full rounded-xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#18181B] px-3.5 py-2.5 text-sm text-[#111827] dark:text-[#F9FAFB] placeholder-[#9CA3AF] focus:border-[#111827] dark:focus:border-white focus:outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#111827] dark:text-[#F9FAFB]">Your email *</label>
                <input
                  type="email"
                  required
                  placeholder="jordan@clinicalbotanicals.com"
                  className="w-full rounded-xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#18181B] px-3.5 py-2.5 text-sm text-[#111827] dark:text-[#F9FAFB] placeholder-[#9CA3AF] focus:border-[#111827] dark:focus:border-white focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#111827] dark:text-[#F9FAFB]">Inquiry category</label>
              <CustomSelect
                value={inquiryType}
                onChange={(val) => setInquiryType(val)}
                options={[
                  { value: "general", label: "General Botanical & Formula Inquiry" },
                  { value: "coa", label: "Certificate of Analysis (COA) / Batch Testing" },
                  { value: "practitioner", label: "Practitioner & Clinical Wholesale Orders" },
                  { value: "subdomain", label: "Product Subdomain & Clinical Research Monograph" },
                ]}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#111827] dark:text-[#F9FAFB]">Subject *</label>
              <input
                type="text"
                required
                placeholder="e.g. Inquiring on Marine Collagen Peptides heavy metals test"
                className="w-full rounded-xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#18181B] px-3.5 py-2.5 text-sm text-[#111827] dark:text-[#F9FAFB] placeholder-[#9CA3AF] focus:border-[#111827] dark:focus:border-white focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#111827] dark:text-[#F9FAFB]">Message *</label>
              <textarea
                rows={4}
                required
                placeholder="Provide details about your inquiry, patient cohort, or batch specifications..."
                className="w-full rounded-xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#18181B] px-3.5 py-2.5 text-sm text-[#111827] dark:text-[#F9FAFB] placeholder-[#9CA3AF] focus:border-[#111827] dark:focus:border-white focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#111827] hover:bg-[#1F2937] dark:bg-white dark:hover:bg-[#E5E7EB] px-6 py-3 text-xs font-semibold text-white dark:text-[#111827] transition-all shadow-xs cursor-pointer"
            >
              <Send className="h-4 w-4" />
              Send consultation request
            </button>
          </form>
        )}
      </main>

      <Footer />
    </div>
  );
}
