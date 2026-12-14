"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import {
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  ExternalLink,
  Handshake,
  Headphones,
  Loader2,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Sparkles,
} from "lucide-react";
import CustomSelect from "@/components/ui/CustomSelect";
import { SITE_DOMAIN } from "@/lib/domain";

const EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

const INQUIRY_OPTIONS = [
  { value: "general", label: "General Inquiries" },
  { value: "support", label: "Technical Support & Subdomains" },
  { value: "partnerships", label: "Business Partnerships" },
  { value: "coa", label: "COA & Chromatography Verification" },
  { value: "project", label: "New Formulation / Custom Project" },
];

const FAQS = [
  {
    q: "How quickly does the team respond to contact inquiries?",
    a: "We review incoming requests continuously during business hours and aim to respond to all general, technical, and partnership messages within one business day (usually under 4 hours).",
  },
  {
    q: "How do I start a new project or dedicated product microsite?",
    a: "Select 'New Formulation / Custom Project' in the form above with your target timeline and goals. Our engineering and formulation leads will send over a scoping brief and technical onboarding checklist.",
  },
  {
    q: "What kind of technical support do you provide?",
    a: "Our technical support covers subdomain deployment troubleshooting, static bundle WebP asset optimization, metadata/SEO schema checks, and account access issues.",
  },
  {
    q: "How can clinical practices or brands explore business partnerships?",
    a: "Use the Business Partnerships inquiry option or email our partnerships desk directly. We collaborate with clinical nutritionists, longevity clinics, and verified botanical suppliers.",
  },
  {
    q: "Can I request third-party lab assays or batch COAs here?",
    a: "Yes. Choose 'COA & Chromatography Verification' in the dropdown and include the product name or subdomain. Our quality team will provide batch-level purity documentation.",
  },
  {
    q: "Are in-person consultations available at your San Francisco office?",
    a: "Scheduled partner meetings are available Monday through Friday between 9:00 AM and 6:00 PM PST at our Market Street headquarters.",
  },
];

interface FormErrors {
  fullName?: string;
  email?: string;
  subject?: string;
  message?: string;
  acceptedPrivacy?: string;
}

export default function ContactPageView() {
  const formRef = useRef<HTMLDivElement>(null);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [inquiryType, setInquiryType] = useState("general");
  const [message, setMessage] = useState("");
  const [acceptedPrivacy, setAcceptedPrivacy] = useState(false);

  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const scrollToForm = (presetType?: string) => {
    if (presetType) setInquiryType(presetType);
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const validate = (): FormErrors => {
    const next: FormErrors = {};
    if (!fullName.trim() || fullName.trim().length < 2) {
      next.fullName = "Please enter your full name.";
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = "Please enter a valid email address.";
    }
    if (!subject.trim() || subject.trim().length < 3) {
      next.subject = "Please add a short subject line.";
    }
    if (!message.trim() || message.trim().length < 15) {
      next.message = "Please enter a message of at least 15 characters.";
    }
    if (!acceptedPrivacy) {
      next.acceptedPrivacy = "Please confirm you agree to our privacy policy.";
    }
    return next;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);

    await new Promise((resolve) => setTimeout(resolve, 850));

    setSubmitting(false);
    setSubmitted(true);
  };

  const resetForm = () => {
    setFullName("");
    setEmail("");
    setSubject("");
    setMessage("");
    setAcceptedPrivacy(false);
    setErrors({});
    setSubmitted(false);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="w-full">
        {/* ============================================================ */}
        {/* HERO SECTION                                                 */}
        {/* ============================================================ */}
        <section className="relative overflow-hidden border-b border-[#E5E7EB] dark:border-[#27272A]">
          {/* Subtle decorative grid + vignette */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#E5E7EB_1px,transparent_1px),linear-gradient(to_bottom,#E5E7EB_1px,transparent_1px)] dark:bg-[linear-gradient(to_right,#27272A_1px,transparent_1px),linear-gradient(to_bottom,#27272A_1px,transparent_1px)] bg-[size:48px_48px] opacity-35 [mask-image:radial-gradient(ellipse_75%_65%_at_50%_15%,#000_55%,transparent_100%)]"
          />

          <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-14 pb-16 sm:pt-20 sm:pb-20">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: EXPO }}
              className="max-w-3xl space-y-6"
            >
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-[11px] font-bold tracking-[0.18em] uppercase text-[#6B7280] dark:text-[#A1A1AA]">
                  GET IN TOUCH
                </span>
                <span className="h-1 w-1 rounded-full bg-[#D1D5DB] dark:bg-[#3F3F46]" />
                <span className="inline-flex items-center gap-2 rounded-full border border-[#E5E7EB] dark:border-[#27272A] bg-white/90 dark:bg-[#121214]/90 px-3 py-1 text-xs font-medium text-[#111827] dark:text-[#F9FAFB] shadow-xs">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#10B981] opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-[#10B981]" />
                  </span>
                  Available for new projects
                </span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-[-0.03em] text-[#111827] dark:text-[#F9FAFB] leading-[1.06]">
                Let&apos;s Start a Conversation.
              </h1>

              <p className="text-base sm:text-lg text-[#6B7280] dark:text-[#A1A1AA] leading-relaxed max-w-2xl">
                Whether you have questions about bioactive formulations, want to launch a dedicated product microsite, need technical support, or are exploring a strategic partnership — our team is ready to help.
              </p>
            </motion.div>
          </div>
        </section>

        {/* ============================================================ */}
        {/* MAIN TWO-COLUMN CONTACT SECTION                              */}
        {/* ============================================================ */}
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* LEFT COLUMN: CONTACT INFORMATION CARDS */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.08, ease: EXPO }}
              className="lg:col-span-5 space-y-4"
            >
              <div className="space-y-1.5 pb-2">
                <h2 className="text-xl font-bold tracking-tight text-[#111827] dark:text-[#F9FAFB]">
                  Direct channels
                </h2>
                <p className="text-sm text-[#6B7280] dark:text-[#A1A1AA]">
                  Connect directly with our San Francisco headquarters or lab desk.
                </p>
              </div>

              {/* Email Card */}
              <a
                href={`mailto:hello@${SITE_DOMAIN}`}
                className="group flex items-start gap-4 rounded-2xl border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#D1D5DB] dark:hover:border-[#3F3F46] hover:shadow-sm"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#18181B] text-[#111827] dark:text-[#F9FAFB] transition-colors group-hover:bg-[#111827] group-hover:text-white dark:group-hover:bg-white dark:group-hover:text-[#111827]">
                  <Mail className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-[#111827] dark:text-[#F9FAFB]">
                      Email Address
                    </h3>
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#9CA3AF] group-hover:text-[#111827] dark:group-hover:text-white transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                  <p className="mt-1 text-xs text-[#6B7280] dark:text-[#A1A1AA]">
                    For inquiries, briefs, and formulation requests
                  </p>
                  <p className="mt-1.5 text-sm font-medium text-[#111827] dark:text-[#F9FAFB] truncate">
                    hello@{SITE_DOMAIN}
                  </p>
                </div>
              </a>

              {/* Phone Card */}
              <a
                href="tel:+14158904210"
                className="group flex items-start gap-4 rounded-2xl border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#D1D5DB] dark:hover:border-[#3F3F46] hover:shadow-sm"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#18181B] text-[#111827] dark:text-[#F9FAFB] transition-colors group-hover:bg-[#111827] group-hover:text-white dark:group-hover:bg-white dark:group-hover:text-[#111827]">
                  <Phone className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-[#111827] dark:text-[#F9FAFB]">
                      Phone Number
                    </h3>
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#9CA3AF] group-hover:text-[#111827] dark:group-hover:text-white transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                  <p className="mt-1 text-xs text-[#6B7280] dark:text-[#A1A1AA]">
                    Speak directly with our advisory &amp; support desk
                  </p>
                  <p className="mt-1.5 text-sm font-medium text-[#111827] dark:text-[#F9FAFB]">
                    +1 (415) 890-4210
                  </p>
                </div>
              </a>

              {/* Office Location + Business Hours 2-up Bento */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
                <div className="flex items-start gap-4 rounded-2xl border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#D1D5DB] dark:hover:border-[#3F3F46]">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#18181B] text-[#111827] dark:text-[#F9FAFB]">
                    <MapPin className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-[#111827] dark:text-[#F9FAFB]">
                      Office Location
                    </h3>
                    <p className="mt-1 text-xs text-[#6B7280] dark:text-[#A1A1AA] leading-relaxed">
                      548 Market Street, Suite 4120
                      <br />
                      San Francisco, CA 94104
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4 rounded-2xl border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#D1D5DB] dark:hover:border-[#3F3F46]">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#18181B] text-[#111827] dark:text-[#F9FAFB]">
                    <Clock className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-[#111827] dark:text-[#F9FAFB]">
                      Business Hours
                    </h3>
                    <p className="mt-1 text-xs text-[#6B7280] dark:text-[#A1A1AA] leading-relaxed">
                      Monday – Friday · 9:00 AM – 6:00 PM PST
                      <br />
                      Saturday – Sunday · Async email support
                    </p>
                  </div>
                </div>
              </div>

              {/* Social Links Card */}
              <div className="rounded-2xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#121214] p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-[#111827] dark:text-[#F9FAFB]">
                    Social &amp; Research Feeds
                  </h3>
                  <span className="text-[11px] text-[#6B7280] dark:text-[#A1A1AA]">
                    Follow updates
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {[
                    {
                      label: "X / Twitter",
                      href: "https://x.com",
                      icon: (
                        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M4 4l11.733 16h4.267l-11.733 -16z" />
                          <path d="M4 20l6.768 -6.768m2.46 -2.46l6.772 -6.772" />
                        </svg>
                      ),
                    },
                    {
                      label: "LinkedIn",
                      href: "https://linkedin.com",
                      icon: (
                        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
                          <rect width="4" height="12" x="2" y="9" />
                          <circle cx="4" cy="4" r="2" />
                        </svg>
                      ),
                    },
                    {
                      label: "Instagram",
                      href: "https://instagram.com",
                      icon: (
                        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2">
                          <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                          <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                        </svg>
                      ),
                    },
                    {
                      label: "GitHub",
                      href: "https://github.com",
                      icon: (
                        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
                        </svg>
                      ),
                    },
                  ].map((s) => (
                    <a
                      key={s.label}
                      href={s.href}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#18181B] px-3 py-1.5 text-xs font-medium text-[#111827] dark:text-[#F9FAFB] hover:bg-[#111827] hover:text-white dark:hover:bg-white dark:hover:text-[#111827] transition-colors"
                    >
                      {s.icon}
                      <span>{s.label}</span>
                    </a>
                  ))}
                </div>
              </div>
            </motion.div>

            {/* RIGHT COLUMN: PREMIUM CONTACT FORM CARD */}
            <motion.div
              ref={formRef}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.14, ease: EXPO }}
              className="lg:col-span-7 scroll-mt-24"
            >
              <div className="rounded-3xl border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] p-6 sm:p-9 shadow-[0_8px_36px_rgba(0,0,0,0.04)] dark:shadow-[0_12px_40px_rgba(0,0,0,0.45)]">
                <AnimatePresence mode="wait">
                  {submitted ? (
                    <motion.div
                      key="success"
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      transition={{ duration: 0.3, ease: EXPO }}
                      className="py-12 px-4 text-center space-y-5"
                    >
                      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#ECFDF5] dark:bg-[#10B981]/15 border border-[#10B981]/30 text-[#10B981]">
                        <CheckCircle2 className="h-7 w-7" />
                      </div>
                      <div className="space-y-2 max-w-md mx-auto">
                        <h3 className="text-2xl font-bold tracking-tight text-[#111827] dark:text-[#F9FAFB]">
                          Message received
                        </h3>
                        <p className="text-sm text-[#6B7280] dark:text-[#A1A1AA] leading-relaxed">
                          Thank you, <span className="font-semibold text-[#111827] dark:text-white">{fullName}</span>. Your message regarding <span className="font-semibold text-[#111827] dark:text-white">{subject}</span> has been routed to our team. We&apos;ll reply at <span className="font-medium text-[#111827] dark:text-white">{email}</span> within 24 hours.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={resetForm}
                        className="inline-flex items-center gap-2 rounded-full border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#18181B] px-5 py-2.5 text-xs font-semibold text-[#111827] dark:text-[#F9FAFB] hover:bg-[#F3F4F6] dark:hover:bg-[#27272A] transition-colors cursor-pointer"
                      >
                        Send another message
                      </button>
                    </motion.div>
                  ) : (
                    <motion.form
                      key="form"
                      noValidate
                      onSubmit={handleSubmit}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="space-y-6"
                    >
                      <div className="space-y-1.5 border-b border-[#E5E7EB] dark:border-[#27272A] pb-5">
                        <h2 className="text-xl font-bold tracking-tight text-[#111827] dark:text-[#F9FAFB]">
                          Send us a message
                        </h2>
                        <p className="text-xs sm:text-sm text-[#6B7280] dark:text-[#A1A1AA]">
                          Fill out the details below and the right specialist will follow up promptly.
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <div className="space-y-1.5">
                          <label
                            htmlFor="contact-full-name"
                            className="block text-xs font-semibold text-[#111827] dark:text-[#F9FAFB]"
                          >
                            Full Name <span className="text-[#EF4444]">*</span>
                          </label>
                          <input
                            id="contact-full-name"
                            type="text"
                            value={fullName}
                            onChange={(e) => {
                              setFullName(e.target.value);
                              if (errors.fullName) setErrors((p) => ({ ...p, fullName: undefined }));
                            }}
                            placeholder="Dr. Jordan Ellis"
                            aria-invalid={Boolean(errors.fullName)}
                            className={`w-full h-11 rounded-xl border px-3.5 text-sm text-[#111827] dark:text-[#F9FAFB] placeholder-[#9CA3AF] bg-[#F9FAFB] dark:bg-[#18181B] focus:bg-white dark:focus:bg-[#121214] focus:outline-none transition-all ${
                              errors.fullName
                                ? "border-[#EF4444] focus:ring-2 focus:ring-[#EF4444]/20"
                                : "border-[#E5E7EB] dark:border-[#27272A] focus:border-[#111827] dark:focus:border-white focus:ring-2 focus:ring-[#111827]/10 dark:focus:ring-white/10"
                            }`}
                          />
                          {errors.fullName && (
                            <p className="inline-flex items-center gap-1 text-[11px] text-[#EF4444] font-medium">
                              <AlertCircle className="h-3 w-3 shrink-0" />
                              {errors.fullName}
                            </p>
                          )}
                        </div>

                        <div className="space-y-1.5">
                          <label
                            htmlFor="contact-email"
                            className="block text-xs font-semibold text-[#111827] dark:text-[#F9FAFB]"
                          >
                            Email Address <span className="text-[#EF4444]">*</span>
                          </label>
                          <input
                            id="contact-email"
                            type="email"
                            value={email}
                            onChange={(e) => {
                              setEmail(e.target.value);
                              if (errors.email) setErrors((p) => ({ ...p, email: undefined }));
                            }}
                            placeholder="jordan@company.com"
                            aria-invalid={Boolean(errors.email)}
                            className={`w-full h-11 rounded-xl border px-3.5 text-sm text-[#111827] dark:text-[#F9FAFB] placeholder-[#9CA3AF] bg-[#F9FAFB] dark:bg-[#18181B] focus:bg-white dark:focus:bg-[#121214] focus:outline-none transition-all ${
                              errors.email
                                ? "border-[#EF4444] focus:ring-2 focus:ring-[#EF4444]/20"
                                : "border-[#E5E7EB] dark:border-[#27272A] focus:border-[#111827] dark:focus:border-white focus:ring-2 focus:ring-[#111827]/10 dark:focus:ring-white/10"
                            }`}
                          />
                          {errors.email && (
                            <p className="inline-flex items-center gap-1 text-[11px] text-[#EF4444] font-medium">
                              <AlertCircle className="h-3 w-3 shrink-0" />
                              {errors.email}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <div className="space-y-1.5">
                          <label className="block text-xs font-semibold text-[#111827] dark:text-[#F9FAFB]">
                            Inquiry Type
                          </label>
                          <CustomSelect
                            value={inquiryType}
                            onChange={(val) => setInquiryType(val)}
                            options={INQUIRY_OPTIONS}
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label
                            htmlFor="contact-subject"
                            className="block text-xs font-semibold text-[#111827] dark:text-[#F9FAFB]"
                          >
                            Subject <span className="text-[#EF4444]">*</span>
                          </label>
                          <input
                            id="contact-subject"
                            type="text"
                            value={subject}
                            onChange={(e) => {
                              setSubject(e.target.value);
                              if (errors.subject) setErrors((p) => ({ ...p, subject: undefined }));
                            }}
                            placeholder="e.g. Microsite launch or batch COA"
                            aria-invalid={Boolean(errors.subject)}
                            className={`w-full h-11 rounded-xl border px-3.5 text-sm text-[#111827] dark:text-[#F9FAFB] placeholder-[#9CA3AF] bg-[#F9FAFB] dark:bg-[#18181B] focus:bg-white dark:focus:bg-[#121214] focus:outline-none transition-all ${
                              errors.subject
                                ? "border-[#EF4444] focus:ring-2 focus:ring-[#EF4444]/20"
                                : "border-[#E5E7EB] dark:border-[#27272A] focus:border-[#111827] dark:focus:border-white focus:ring-2 focus:ring-[#111827]/10 dark:focus:ring-white/10"
                            }`}
                          />
                          {errors.subject && (
                            <p className="inline-flex items-center gap-1 text-[11px] text-[#EF4444] font-medium">
                              <AlertCircle className="h-3 w-3 shrink-0" />
                              {errors.subject}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label
                          htmlFor="contact-message"
                          className="block text-xs font-semibold text-[#111827] dark:text-[#F9FAFB]"
                        >
                          Message <span className="text-[#EF4444]">*</span>
                        </label>
                        <textarea
                          id="contact-message"
                          rows={5}
                          value={message}
                          onChange={(e) => {
                            setMessage(e.target.value);
                            if (errors.message) setErrors((p) => ({ ...p, message: undefined }));
                          }}
                          placeholder="Share context about your project scope, formulation specifications, or timeline..."
                          aria-invalid={Boolean(errors.message)}
                          className={`w-full rounded-xl border p-3.5 text-sm text-[#111827] dark:text-[#F9FAFB] placeholder-[#9CA3AF] bg-[#F9FAFB] dark:bg-[#18181B] focus:bg-white dark:focus:bg-[#121214] focus:outline-none transition-all resize-y ${
                            errors.message
                              ? "border-[#EF4444] focus:ring-2 focus:ring-[#EF4444]/20"
                              : "border-[#E5E7EB] dark:border-[#27272A] focus:border-[#111827] dark:focus:border-white focus:ring-2 focus:ring-[#111827]/10 dark:focus:ring-white/10"
                          }`}
                        />
                        {errors.message && (
                          <p className="inline-flex items-center gap-1 text-[11px] text-[#EF4444] font-medium">
                            <AlertCircle className="h-3 w-3 shrink-0" />
                            {errors.message}
                          </p>
                        )}
                      </div>

                      {/* Privacy Policy Checkbox */}
                      <div className="space-y-1.5">
                        <label className="flex items-start gap-3 cursor-pointer select-none">
                          <button
                            type="button"
                            role="checkbox"
                            aria-checked={acceptedPrivacy}
                            onClick={() => {
                              setAcceptedPrivacy((prev) => !prev);
                              if (errors.acceptedPrivacy) {
                                setErrors((p) => ({ ...p, acceptedPrivacy: undefined }));
                              }
                            }}
                            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors cursor-pointer ${
                              acceptedPrivacy
                                ? "bg-[#111827] border-[#111827] text-white dark:bg-white dark:border-white dark:text-[#111827]"
                                : "border-[#D1D5DB] dark:border-[#3F3F46] bg-[#F9FAFB] dark:bg-[#18181B]"
                            }`}
                          >
                            {acceptedPrivacy && <Check className="h-3.5 w-3.5 stroke-[2.5]" />}
                          </button>
                          <span className="text-xs text-[#6B7280] dark:text-[#A1A1AA] leading-relaxed">
                            I agree to the{" "}
                            <Link
                              href="/privacy"
                              className="font-semibold text-[#111827] dark:text-[#F9FAFB] underline underline-offset-2"
                            >
                              Privacy Policy
                            </Link>{" "}
                            and consent to Top Supplements Online processing this message to reply to my inquiry.
                          </span>
                        </label>
                        {errors.acceptedPrivacy && (
                          <p className="inline-flex items-center gap-1 text-[11px] text-[#EF4444] font-medium">
                            <AlertCircle className="h-3 w-3 shrink-0" />
                            {errors.acceptedPrivacy}
                          </p>
                        )}
                      </div>

                      <button
                        type="submit"
                        disabled={submitting}
                        className="group w-full h-12 inline-flex items-center justify-center gap-2 rounded-full bg-[#111827] hover:bg-[#1F2937] disabled:opacity-60 dark:bg-white dark:hover:bg-[#E5E7EB] px-6 text-sm font-semibold text-white dark:text-[#111827] shadow-xs transition-all cursor-pointer"
                      >
                        {submitting ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            <span>Sending message...</span>
                          </>
                        ) : (
                          <>
                            <span>Send message</span>
                            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                          </>
                        )}
                      </button>
                    </motion.form>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          </div>
        </section>

        {/* ============================================================ */}
        {/* ALTERNATIVE CONTACT CHANNELS (3-CARD BENTO)                  */}
        {/* ============================================================ */}
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16 border-t border-[#E5E7EB] dark:border-[#27272A]">
          <div className="max-w-2xl space-y-2 mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111827] dark:text-[#F9FAFB]">
              Choose the right team
            </h2>
            <p className="text-sm text-[#6B7280] dark:text-[#A1A1AA]">
              Dedicated desks to route your question straight to the people who can answer it.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: MessageSquare,
                title: "General Inquiries",
                description:
                  "Product specifications, ingredient sourcing transparency, and general platform questions.",
                actionLabel: "Write to general desk",
                email: `hello@${SITE_DOMAIN}`,
                preset: "general",
              },
              {
                icon: Headphones,
                title: "Technical Support",
                description:
                  "Microsite subdomain routing, static deployment troubleshooting, and account diagnostics.",
                actionLabel: "Request technical help",
                email: `support@${SITE_DOMAIN}`,
                preset: "support",
              },
              {
                icon: Handshake,
                title: "Business Partnerships",
                description:
                  "Clinical wholesale programs, research collaborations, and custom formulation launches.",
                actionLabel: "Explore partnerships",
                email: `partnerships@${SITE_DOMAIN}`,
                preset: "partnerships",
              },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.title}
                  className="group rounded-3xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#121214] p-7 flex flex-col justify-between gap-6 transition-all duration-200 hover:-translate-y-1 hover:bg-white dark:hover:bg-[#18181B] hover:shadow-sm"
                >
                  <div className="space-y-4">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#18181B] text-[#111827] dark:text-[#F9FAFB] shadow-2xs">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="text-lg font-bold text-[#111827] dark:text-[#F9FAFB]">
                      {card.title}
                    </h3>
                    <p className="text-sm text-[#6B7280] dark:text-[#A1A1AA] leading-relaxed">
                      {card.description}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[#E5E7EB] dark:border-[#27272A] flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => scrollToForm(card.preset)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#111827] dark:text-[#F9FAFB] hover:underline cursor-pointer"
                    >
                      <span>{card.actionLabel}</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                    </button>
                    <a
                      href={`mailto:${card.email}`}
                      aria-label={`Email ${card.title}`}
                      className="text-xs text-[#6B7280] dark:text-[#A1A1AA] hover:text-[#111827] dark:hover:text-white"
                    >
                      <Mail className="h-4 w-4" />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* ============================================================ */}
        {/* OFFICE LOCATION & MAP SECTION                                */}
        {/* ============================================================ */}
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16 border-t border-[#E5E7EB] dark:border-[#27272A]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Location Info Card */}
            <div className="lg:col-span-5 rounded-3xl border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] p-7 sm:p-8 flex flex-col justify-between gap-8">
              <div className="space-y-5">
                <div className="inline-flex items-center gap-2 rounded-full border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#18181B] px-3 py-1 text-xs font-semibold text-[#111827] dark:text-[#F9FAFB]">
                  <Building2 className="h-3.5 w-3.5" />
                  <span>Headquarters</span>
                </div>

                <div className="space-y-2">
                  <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111827] dark:text-[#F9FAFB]">
                    San Francisco Studio &amp; Lab
                  </h2>
                  <p className="text-sm text-[#6B7280] dark:text-[#A1A1AA] leading-relaxed">
                    Visit our Market Street headquarters for scheduled formulation reviews, partner briefings, and sample handoffs.
                  </p>
                </div>

                <div className="space-y-3 pt-2 text-sm">
                  <div className="flex items-start gap-3 text-[#4B5563] dark:text-[#D4D4D8]">
                    <MapPin className="h-4 w-4 mt-0.5 shrink-0 text-[#111827] dark:text-white" />
                    <span>
                      548 Market Street, Suite 4120
                      <br />
                      San Francisco, CA 94104, United States
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-[#4B5563] dark:text-[#D4D4D8]">
                    <Clock className="h-4 w-4 shrink-0 text-[#111827] dark:text-white" />
                    <span>Mon – Fri · 9:00 AM – 6:00 PM PST</span>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-[#E5E7EB] dark:border-[#27272A]">
                <a
                  href="https://maps.google.com/?q=548+Market+St+San+Francisco+CA+94104"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-[#111827] hover:bg-[#1F2937] dark:bg-white dark:hover:bg-[#E5E7EB] px-5 py-2.5 text-xs font-semibold text-white dark:text-[#111827] transition-all"
                >
                  <span>Get Directions</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>

            {/* Interactive Vector Map Frame */}
            <div className="lg:col-span-7 relative min-h-[320px] sm:min-h-[380px] rounded-3xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F3F4F6] dark:bg-[#121214] overflow-hidden flex items-center justify-center">
              {/* Architectural Street Grid Visual */}
              <svg
                aria-hidden="true"
                viewBox="0 0 800 480"
                className="absolute inset-0 h-full w-full object-cover opacity-55 dark:opacity-35"
              >
                <defs>
                  <pattern id="sf-grid" width="60" height="60" patternUnits="userSpaceOnUse">
                    <path
                      d="M 60 0 L 0 0 0 60"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1"
                      className="text-[#D1D5DB] dark:text-[#27272A]"
                    />
                  </pattern>
                </defs>
                <rect width="800" height="480" fill="url(#sf-grid)" />
                {/* Diagonal Market St artery */}
                <path
                  d="M -40 440 L 840 40"
                  stroke="currentColor"
                  strokeWidth="12"
                  className="text-white dark:text-[#1F1F23]"
                />
                <path
                  d="M 180 0 L 180 480 M 540 0 L 540 480 M 0 210 L 800 210"
                  stroke="currentColor"
                  strokeWidth="6"
                  className="text-white/80 dark:text-[#18181B]"
                />
                <circle
                  cx="420"
                  cy="230"
                  r="95"
                  fill="none"
                  stroke="currentColor"
                  strokeDasharray="6 6"
                  strokeWidth="1.5"
                  className="text-[#9CA3AF] dark:text-[#52525B]"
                />
              </svg>

              {/* Map Marker Card */}
              <div className="relative z-10 flex flex-col items-center gap-3 px-4">
                <div className="relative flex h-12 w-12 items-center justify-center rounded-full bg-[#111827] dark:bg-white text-white dark:text-[#111827] shadow-xl">
                  <span className="animate-ping absolute inline-flex h-12 w-12 rounded-full bg-[#10B981]/40" />
                  <MapPin className="h-5 w-5 relative z-10" />
                </div>

                <div className="rounded-2xl border border-[#E5E7EB] dark:border-[#27272A] bg-white/95 dark:bg-[#18181B]/95 backdrop-blur-md px-4 py-2.5 text-center shadow-lg">
                  <p className="text-xs font-bold text-[#111827] dark:text-[#F9FAFB]">
                    Top Supplements Online
                  </p>
                  <p className="text-[11px] text-[#6B7280] dark:text-[#A1A1AA]">
                    548 Market St · Financial District, SF
                  </p>
                </div>
              </div>

              <div className="absolute bottom-4 right-4 rounded-xl border border-[#E5E7EB] dark:border-[#27272A] bg-white/90 dark:bg-[#18181B]/90 backdrop-blur-sm px-3 py-1.5 text-[11px] font-mono text-[#6B7280] dark:text-[#A1A1AA]">
                37.7897° N, 122.4014° W
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================ */}
        {/* FAQ ACCORDION SECTION                                        */}
        {/* ============================================================ */}
        <section className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
          <div className="text-center space-y-2.5 mb-10">
            <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-[#111827] dark:text-[#F9FAFB]">
              Frequently Asked Questions
            </h2>
            <p className="text-sm text-[#6B7280] dark:text-[#A1A1AA]">
              Quick answers on response times, support coverage, and partnership inquiries.
            </p>
          </div>

          <div className="divide-y divide-[#E5E7EB] dark:divide-[#27272A] rounded-3xl border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] overflow-hidden">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full flex items-center justify-between gap-4 px-6 py-5 text-left hover:bg-[#F9FAFB] dark:hover:bg-[#18181B] transition-colors cursor-pointer"
                  >
                    <span className="text-sm sm:text-base font-semibold text-[#111827] dark:text-[#F9FAFB]">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#6B7280] transition-transform duration-300 ${
                        isOpen ? "rotate-180 text-[#111827] dark:text-white" : ""
                      }`}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25, ease: EXPO }}
                        className="overflow-hidden"
                      >
                        <p className="px-6 pb-5 text-sm text-[#6B7280] dark:text-[#A1A1AA] leading-relaxed">
                          {item.a}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </section>

        {/* ============================================================ */}
        {/* FINAL CTA SECTION                                            */}
        {/* ============================================================ */}
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-6">
          <div className="relative overflow-hidden rounded-3xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#121214] p-8 sm:p-14 text-center">
            <div className="relative z-10 mx-auto max-w-2xl space-y-5">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#18181B] px-3 py-1 text-xs font-medium text-[#6B7280] dark:text-[#A1A1AA]">
                <Sparkles className="h-3.5 w-3.5 text-[#111827] dark:text-white" />
                <span>Direct Advisory Line</span>
              </div>

              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#111827] dark:text-[#F9FAFB]">
                Still Have Questions?
              </h2>
              <p className="text-sm sm:text-base text-[#6B7280] dark:text-[#A1A1AA] leading-relaxed">
                We&apos;re always happy to hear from you. Reach out and let&apos;s find the right solution together.
              </p>

              <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                <a
                  href={`mailto:hello@${SITE_DOMAIN}`}
                  className="inline-flex items-center gap-2 rounded-full bg-[#111827] hover:bg-[#1F2937] dark:bg-white dark:hover:bg-[#E5E7EB] px-6 py-3 text-sm font-semibold text-white dark:text-[#111827] shadow-xs transition-all"
                >
                  <Mail className="h-4 w-4" />
                  <span>Email hello@{SITE_DOMAIN}</span>
                  <ArrowUpRight className="h-4 w-4" />
                </a>
                <button
                  type="button"
                  onClick={() => scrollToForm("general")}
                  className="inline-flex items-center gap-2 rounded-full border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#18181B] px-6 py-3 text-sm font-semibold text-[#111827] dark:text-[#F9FAFB] hover:bg-[#F3F4F6] dark:hover:bg-[#27272A] transition-colors cursor-pointer"
                >
                  <span>Back to contact form</span>
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>
    </MotionConfig>
  );
}
