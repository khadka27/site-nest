"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Layers,
  Mail,
  ShieldCheck,
  MapPin,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import { SITE_DOMAIN } from "@/lib/domain";

export default function Footer() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail("");
  };

  return (
    <footer className="w-full mt-14 sm:mt-20 border-t border-[#27272A] overflow-hidden">
      {/* ================================================================ */}
      {/* UPPER CALLOUT BAND (FULL WIDTH EDITORIAL CTA + NEWSLETTER)       */}
      {/* ================================================================ */}
      <div className="w-full bg-[#18181B] dark:bg-[#141418] text-white border-b border-[#27272A]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-9 space-y-4 sm:space-y-5">
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white leading-[1.18] max-w-2xl">
                Ready to Elevate Your Daily Nutrition &amp; Cellular Longevity?
              </h2>
              <p className="text-sm sm:text-[15px] text-gray-300 leading-relaxed max-w-2xl">
                Explore pure, third-party assayed botanical formulations engineered for cognitive clarity, mitochondrial vitality, and restorative sleep — each backed by transparent research monographs and dedicated microsites.
              </p>

              {/* Newsletter Input + Primary Action Pill (Responsive Mobile Stack -> Row) */}
              <div className="pt-1 flex flex-col sm:flex-row sm:items-stretch gap-3 max-w-2xl">
                {subscribed ? (
                  <div className="inline-flex items-center gap-2 rounded-xl border border-[#10B981]/40 bg-[#10B981]/10 px-4 py-3 text-xs sm:text-sm font-medium text-[#10B981]">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>
                      Subscribed! Research briefs &amp; COA updates will arrive in your inbox.
                    </span>
                  </div>
                ) : (
                  <form
                    onSubmit={handleSubscribe}
                    className="flex items-center flex-1 min-w-0 rounded-xl border border-white/25 bg-white/5 px-3.5 py-1.5 focus-within:border-white transition-colors sm:max-w-md min-h-[46px]"
                  >
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Your Email"
                      aria-label="Your Email"
                      className="w-full min-w-0 bg-transparent py-2 text-xs sm:text-sm text-white placeholder-gray-400 focus:outline-none"
                    />
                    <button
                      type="submit"
                      aria-label="Subscribe to research updates"
                      className="ml-2 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-white/80 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
                    >
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </form>
                )}

                <Link
                  href="/products"
                  className="inline-flex items-center justify-center rounded-xl bg-white hover:bg-gray-100 text-[#111827] px-6 py-3 min-h-[46px] text-xs sm:text-sm font-semibold transition-colors shrink-0 shadow-xs w-full sm:w-auto"
                >
                  Explore Formulations
                </Link>
              </div>
            </div>

            {/* Expressive Flourish Accent (Desktop) */}
            <div className="hidden lg:flex lg:col-span-3 justify-end items-center pr-2">
              <svg
                aria-hidden="true"
                viewBox="0 0 160 140"
                className="w-36 h-32 text-white/85"
                fill="none"
                stroke="currentColor"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M 18 22 C 42 12, 64 28, 58 46 C 53 60, 38 52, 46 40 C 56 26, 86 44, 72 108 L 116 34" />
                <path d="M 118 66 L 138 56" />
                <path d="M 114 96 L 146 112" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* ================================================================ */}
      {/* LOWER DIRECTORY BAND (FULL WIDTH, ALL-DEVICE RESPONSIVE GRID)    */}
      {/* ================================================================ */}
      <div className="w-full bg-[#09090B] text-[#A1A1AA]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
          <div className="grid grid-cols-2 md:grid-cols-12 gap-x-6 gap-y-8 sm:gap-10 pb-8 sm:pb-10">
            {/* Brand & Real Contact Details */}
            <div className="col-span-2 md:col-span-5 lg:col-span-4 space-y-4 sm:space-y-5">
              <Link
                href="/"
                className="inline-flex items-center gap-2.5 font-bold text-xl text-white"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-[#111827] shrink-0">
                  <Layers className="h-4 w-4" />
                </div>
                <span className="tracking-tight">
                  SiteNest{" "}
                  <span className="text-xs font-mono font-normal text-[#A1A1AA]">
                    Botanicals
                  </span>
                </span>
              </Link>

              <ul className="space-y-2.5 sm:space-y-3 text-xs sm:text-sm">
                <li className="flex items-center gap-2.5 min-w-0">
                  <Mail className="h-4 w-4 text-[#D4D4D8] shrink-0" />
                  <a
                    href={`mailto:formulations@${SITE_DOMAIN}`}
                    className="hover:text-white transition-colors truncate"
                  >
                    formulations@{SITE_DOMAIN}
                  </a>
                </li>
                <li className="flex items-center gap-2.5 min-w-0">
                  <ShieldCheck className="h-4 w-4 text-[#10B981] shrink-0" />
                  <a
                    href={`mailto:quality@${SITE_DOMAIN}`}
                    className="hover:text-white transition-colors truncate"
                  >
                    quality@{SITE_DOMAIN} (COA Verification)
                  </a>
                </li>
                <li className="flex items-center gap-2.5">
                  <MapPin className="h-4 w-4 text-[#D4D4D8] shrink-0" />
                  <span>San Francisco, CA &amp; Boulder, CO</span>
                </li>
              </ul>
            </div>

            {/* Column 1: Formulations */}
            <div className="col-span-1 md:col-span-2 lg:col-span-3 space-y-3 sm:space-y-4">
              <h3 className="text-sm font-semibold text-white">Formulations</h3>
              <ul className="space-y-2.5 text-xs sm:text-sm">
                <li>
                  <Link href="/products" className="hover:text-white transition-colors inline-block py-0.5">
                    All Products
                  </Link>
                </li>
                <li>
                  <Link href="/products?category=longevity" className="hover:text-white transition-colors inline-block py-0.5">
                    Longevity &amp; Anti-Aging
                  </Link>
                </li>
                <li>
                  <Link href="/products?category=cognitive" className="hover:text-white transition-colors inline-block py-0.5">
                    Cognitive &amp; Focus
                  </Link>
                </li>
                <li>
                  <Link href="/products?category=vitality" className="hover:text-white transition-colors inline-block py-0.5">
                    Energy &amp; Vitality
                  </Link>
                </li>
                <li>
                  <Link href="/products?category=recovery" className="hover:text-white transition-colors inline-block py-0.5">
                    Recovery &amp; Sleep
                  </Link>
                </li>
              </ul>
            </div>

            {/* Column 2: Research & Info */}
            <div className="col-span-1 md:col-span-3 lg:col-span-3 space-y-3 sm:space-y-4">
              <h3 className="text-sm font-semibold text-white">Research &amp; Info</h3>
              <ul className="space-y-2.5 text-xs sm:text-sm">
                <li>
                  <Link href="/articles" className="hover:text-white transition-colors inline-block py-0.5">
                    Research Articles
                  </Link>
                </li>
                <li>
                  <Link href="/ingredients" className="hover:text-white transition-colors inline-block py-0.5">
                    Active Ingredients
                  </Link>
                </li>
                <li>
                  <Link href="/authors" className="hover:text-white transition-colors inline-block py-0.5">
                    Authors &amp; Experts
                  </Link>
                </li>
                <li>
                  <Link href="/about" className="hover:text-white transition-colors inline-block py-0.5">
                    About Us
                  </Link>
                </li>
                <li>
                  <Link href="/privacy" className="hover:text-white transition-colors inline-block py-0.5">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="hover:text-white transition-colors inline-block py-0.5">
                    Terms &amp; Conditions
                  </Link>
                </li>
              </ul>
            </div>

            {/* Column 3: Support (2-col mini grid on mobile, stacked on md+) */}
            <div className="col-span-2 md:col-span-2 lg:col-span-2 space-y-3 sm:space-y-4">
              <h3 className="text-sm font-semibold text-white">Support</h3>
              <ul className="grid grid-cols-2 md:grid-cols-1 gap-x-6 gap-y-2.5 text-xs sm:text-sm">
                <li>
                  <Link href="/contact" className="hover:text-white transition-colors inline-block py-0.5">
                    Contact Advisory
                  </Link>
                </li>
                <li>
                  <Link href="/faq" className="hover:text-white transition-colors inline-block py-0.5">
                    FAQ &amp; Protocols
                  </Link>
                </li>
                <li>
                  <Link href="/products?category=botanicals" className="hover:text-white transition-colors inline-block py-0.5">
                    Pure Botanicals
                  </Link>
                </li>
                <li>
                  <Link href="/login" className="hover:text-white transition-colors inline-block py-0.5">
                    Admin Portal
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom Copyright & Social Icons Bar */}
          <div className="pt-6 sm:pt-8 border-t border-[#27272A] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#71717A] text-center sm:text-left">
            <p className="leading-relaxed">
              © 2026 SiteNest Botanical Nutrition Inc. ({SITE_DOMAIN}). All rights reserved.
            </p>
            <div className="flex items-center gap-3 shrink-0">
              <a
                href="https://x.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="X / Twitter"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#111827] hover:bg-gray-200 transition-colors"
              >
                <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current" aria-hidden="true">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#111827] hover:bg-gray-200 transition-colors"
              >
                <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-none stroke-current" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#111827] hover:bg-gray-200 transition-colors"
              >
                <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current" aria-hidden="true">
                  <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2z" />
                  <circle cx="4" cy="4" r="2" />
                </svg>
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
