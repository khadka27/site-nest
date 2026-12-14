"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  animate,
  motion,
  MotionConfig,
  useInView,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Award,
  BookOpen,
  Compass,
  Eye,
  FlaskConical,
  Globe,
  HeartHandshake,
  Layers,
  Leaf,
  Lightbulb,
  Microscope,
  Quote,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
  Zap,
} from "lucide-react";
import { getSubdomainHost } from "@/lib/domain";

const EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

export interface AboutAuthorCard {
  id: string;
  name: string;
  slug: string;
  email: string;
  expertise: string | null;
  bio: string | null;
  avatarUrl: string | null;
  socials: {
    twitter?: string;
    linkedin?: string;
    website?: string;
  };
  articlesCount: number;
}

export interface AboutStatsProps {
  liveProducts: number;
  publishedMonographs: number;
  authorsCount: number;
}

/* Editable company milestones — customize years & copy as your timeline evolves */
const EDITABLE_TIMELINE = [
  {
    year: "2023",
    phase: "Foundation",
    title: "Formulation Transparency Initiative",
    description:
      "Established our founding commitment to publish active assay data and extraction methods openly alongside every botanical supplement.",
    image:
      "https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?auto=format&fit=crop&w=900&q=80",
  },
  {
    year: "2024",
    phase: "Extraction Standards",
    title: "Supercritical CO2 & Clean Sourcing",
    description:
      "Standardized solvent-free supercritical CO2 and pure water extraction workflows paired with independent heavy-metal ICP-MS screening.",
    image:
      "https://images.unsplash.com/photo-1579154204601-01588f351e67?auto=format&fit=crop&w=900&q=80",
  },
  {
    year: "2025",
    phase: "Subdomain Architecture",
    title: "Dedicated Research Microsites",
    description:
      "Launched isolated subdomain infrastructure so each formulation maintains its own dedicated specification, dosing guide, and batch records.",
    image:
      "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=900&q=80",
  },
  {
    year: "2026",
    phase: "Editorial Library",
    title: "Clinical Research & Practitioner Portal",
    description:
      "Expanded our peer-reviewed botanical monograph library, active ingredient index, and practitioner advisory network.",
    image:
      "https://images.unsplash.com/photo-1576086213369-97a306d36557?auto=format&fit=crop&w=900&q=80",
  },
];

/* Editable core values */
const CORE_VALUES = [
  {
    icon: Lightbulb,
    title: "Innovation",
    description:
      "Applying liposomal delivery and clean extraction chemistry to improve compound bioavailability.",
  },
  {
    icon: ShieldCheck,
    title: "Transparency",
    description:
      "Publishing full ingredient provenance, standardization percentages, and third-party screening openly.",
  },
  {
    icon: HeartHandshake,
    title: "Collaboration",
    description:
      "Working side-by-side with biochemists, clinicians, and organic botanical growers worldwide.",
  },
  {
    icon: Award,
    title: "Excellence",
    description:
      "Manufacturing exclusively in cGMP-registered facilities with zero artificial binders or flow agents.",
  },
  {
    icon: Users,
    title: "Customer First",
    description:
      "Structuring every monograph and microsite for real human clarity rather than marketing jargon.",
  },
  {
    icon: TrendingUp,
    title: "Continuous Learning",
    description:
      "Updating dossiers continuously as new clinical pharmacokinetic trials and analytical data emerge.",
  },
];

/* Editable 4-step workflow */
const WORK_PROCESS = [
  {
    step: "01",
    title: "Discover",
    description:
      "Evaluate clinical nutrition gaps, raw botanical terroir quality, and real bioavailability bottlenecks.",
  },
  {
    step: "02",
    title: "Strategize",
    description:
      "Define standardized extract ratios, synergistic co-factors, and solvent-free processing parameters.",
  },
  {
    step: "03",
    title: "Create",
    description:
      "Produce cGMP test lots, run triple-batch chromatography, and publish a dedicated subdomain dossier.",
  },
  {
    step: "04",
    title: "Deliver",
    description:
      "Ship verified formulations directly while keeping dosing guidance and research citations continuously updated.",
  },
];

/* Editable fallback team cards if database Authors table has none yet */
const FALLBACK_TEAM: AboutAuthorCard[] = [
  {
    id: "placeholder-1",
    name: "Dr. Elena Vance",
    slug: "",
    email: "research@topsupplementsonline.com",
    expertise: "Chief Scientific Advisor · Nutritional Biochemistry",
    bio: "Leads formulation pharmacokinetics, chelate stability testing, and monograph peer review.",
    avatarUrl:
      "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=600&q=80",
    socials: { linkedin: "https://linkedin.com", twitter: "https://x.com" },
    articlesCount: 0,
  },
  {
    id: "placeholder-2",
    name: "Marcus Chen",
    slug: "",
    email: "extraction@topsupplementsonline.com",
    expertise: "Director of Botanical Extraction & QA",
    bio: "Oversees supercritical CO2 extraction protocols and ISO-17025 heavy metal batch screening.",
    avatarUrl:
      "https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&w=600&q=80",
    socials: { linkedin: "https://linkedin.com" },
    articlesCount: 0,
  },
  {
    id: "placeholder-3",
    name: "Claire Sato",
    slug: "",
    email: "editorial@topsupplementsonline.com",
    expertise: "Head of Clinical Research Systems",
    bio: "Architects our dedicated product microsites and open-access ingredient monograph platform.",
    avatarUrl:
      "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=600&q=80",
    socials: { linkedin: "https://linkedin.com", twitter: "https://x.com" },
    articlesCount: 0,
  },
];

/* Editable sample practitioner testimonials (placeholder examples) */
const SAMPLE_TESTIMONIALS = [
  {
    quote:
      "Having an isolated microsite for each supplement—complete with extraction notes and purity testing—makes clinical recommendations vastly easier for our patients.",
    name: "Dr. Hannah Brooks",
    role: "Integrative Wellness Clinic (Sample Feedback)",
    initials: "HB",
    avatar:
      "https://images.unsplash.com/photo-1594824476967-48c8b964273f?auto=format&fit=crop&w=200&q=80",
    org: "Pacific Longevity Lab",
  },
  {
    quote:
      "Their commitment to eliminating magnesium stearate and synthetic binders sets a clear benchmark across every botanical SKU we review.",
    name: "David Patel, MS",
    role: "Formulation Consultant (Sample Feedback)",
    initials: "DP",
    avatar:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80",
    org: "BioForm Advisory",
  },
  {
    quote:
      "Clean design meets verifiable science. Every ingredient monograph reads clearly without inflated claims or confusing label clutter.",
    name: "Rachel Alvarez",
    role: "Clinical Dietitian (Sample Feedback)",
    initials: "RA",
    avatar:
      "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=200&q=80",
    org: "Verve Nutrition Group",
  },
];

function AnimatedStatNumber({
  value,
  suffix = "",
}: {
  value: number;
  suffix?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const reduce = useReducedMotion();
  const mv = useMotionValue(0);
  const formatted = useTransform(
    mv,
    (v) => `${Math.round(v).toLocaleString("en-US")}${suffix}`
  );

  useEffect(() => {
    if (!inView) return;
    if (reduce) {
      mv.set(value);
      return;
    }
    const ctrl = animate(mv, value, { duration: 1.1, ease: [0.33, 1, 0.68, 1] });
    return () => ctrl.stop();
  }, [inView, value, reduce, mv]);

  return (
    <motion.span ref={ref} className="tabular-nums">
      {formatted}
    </motion.span>
  );
}

export default function AboutPageView({
  stats,
  authors,
}: {
  stats: AboutStatsProps;
  authors: AboutAuthorCard[];
}) {
  const [storyHovered, setStoryHovered] = useState(false);
  const teamToDisplay = authors.length > 0 ? authors : FALLBACK_TEAM;

  const metricTiles = [
    {
      label: "Active Product Microsites",
      value: stats.liveProducts,
      suffix: "",
      note: "Live isolated subdomains",
    },
    {
      label: "Published Monographs",
      value: stats.publishedMonographs,
      suffix: "",
      note: "Articles & ingredient dossiers",
    },
    {
      label: "Research Specialists",
      value: stats.authorsCount > 0 ? stats.authorsCount : FALLBACK_TEAM.length,
      suffix: "",
      note: stats.authorsCount > 0 ? "Verified editorial authors" : "Core editorial team",
    },
    {
      label: "Third-Party Screened",
      value: 100,
      suffix: "%",
      note: "cGMP & purity standard",
    },
  ];

  return (
    <MotionConfig reducedMotion="user">
      <div className="w-full overflow-x-clip">
        {/* ============================================================ */}
        {/* 1. HERO SECTION — WHO WE ARE                                 */}
        {/* ============================================================ */}
        <section className="relative overflow-hidden border-b border-[#E5E7EB] dark:border-[#27272A]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#E5E7EB_1px,transparent_1px),linear-gradient(to_bottom,#E5E7EB_1px,transparent_1px)] dark:bg-[linear-gradient(to_right,#27272A_1px,transparent_1px),linear-gradient(to_bottom,#27272A_1px,transparent_1px)] bg-[size:52px_52px] opacity-35 [mask-image:radial-gradient(ellipse_75%_70%_at_50%_10%,#000_55%,transparent_100%)]"
          />

          <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-16 pb-20 sm:pt-24 sm:pb-28">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: EXPO }}
                className="lg:col-span-8 space-y-6"
              >
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-[11px] font-bold tracking-[0.18em] uppercase text-[#6B7280] dark:text-[#A1A1AA]">
                    ABOUT US
                  </span>
                  <span className="h-1 w-1 rounded-full bg-[#D1D5DB] dark:bg-[#3F3F46]" />
                  <span className="inline-flex items-center gap-2 rounded-full border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] px-3 py-1 text-xs font-medium text-[#111827] dark:text-[#F9FAFB]">
                    <Leaf className="h-3.5 w-3.5 text-[#10B981]" />
                    Top Supplements Online
                  </span>
                </div>

                <h1 className="text-4xl sm:text-5xl lg:text-[62px] font-extrabold tracking-[-0.03em] text-[#111827] dark:text-[#F9FAFB] leading-[1.05]">
                  Building Ideas Into
                  <br className="hidden sm:inline" /> Meaningful Experiences.
                </h1>

                <p className="text-base sm:text-lg text-[#6B7280] dark:text-[#A1A1AA] leading-relaxed max-w-2xl">
                  Top Supplements Online unites clinical botanical formulation with radical digital transparency—publishing verified lab assays, extraction specifications, and dedicated research microsites for every product we launch.
                </p>

                <div className="pt-2 flex flex-wrap items-center gap-3.5">
                  <a
                    href="#journey"
                    className="inline-flex items-center gap-2 rounded-full bg-[#111827] hover:bg-[#1F2937] dark:bg-white dark:hover:bg-[#E5E7EB] px-6 py-3 text-sm font-semibold text-white dark:text-[#111827] shadow-xs transition-all"
                  >
                    <span>Explore Our Journey</span>
                    <ArrowDown className="h-4 w-4" />
                  </a>
                  <Link
                    href="/contact"
                    className="inline-flex items-center gap-2 rounded-full border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] px-6 py-3 text-sm font-semibold text-[#111827] dark:text-[#F9FAFB] hover:bg-[#F3F4F6] dark:hover:bg-[#18181B] transition-colors"
                  >
                    <span>Get in Touch</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </div>
              </motion.div>

              {/* Floating Identity Highlights */}
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.12, ease: EXPO }}
                className="lg:col-span-4 space-y-3"
              >
                <div className="rounded-3xl border border-[#E5E7EB] dark:border-[#27272A] bg-white/90 dark:bg-[#121214]/90 backdrop-blur-md p-6 shadow-xs space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#6B7280] dark:text-[#A1A1AA]">
                      Digital Formulation Model
                    </span>
                    <Globe className="h-4 w-4 text-[#10B981]" />
                  </div>
                  <p className="text-sm text-[#111827] dark:text-[#F9FAFB] font-medium leading-relaxed">
                    Every bioactive release receives its own isolated domain such as{" "}
                    <span className="font-mono text-xs bg-[#F3F4F6] dark:bg-[#18181B] px-1.5 py-0.5 rounded">
                      {getSubdomainHost("collagen")}
                    </span>{" "}
                    for direct scientific scrutiny.
                  </p>
                  <div className="pt-2 border-t border-[#E5E7EB] dark:border-[#27272A] flex items-center justify-between text-xs text-[#6B7280] dark:text-[#A1A1AA]">
                    <span>cGMP Registered Facilities</span>
                    <span className="font-semibold text-[#111827] dark:text-white">21 CFR 111</span>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* ============================================================ */}
        {/* 2. COMPANY INTRODUCTION — EDITORIAL SPLIT                    */}
        {/* ============================================================ */}
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            {/* Left Copy */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.55, ease: EXPO }}
              className="lg:col-span-6 space-y-5"
            >
              <span className="inline-block text-[11px] font-bold tracking-[0.18em] uppercase text-[#6B7280] dark:text-[#A1A1AA]">
                OUR STORY
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#111827] dark:text-[#F9FAFB] leading-tight">
                More Than Just a Company.
              </h2>

              <div className="space-y-4 text-sm sm:text-base text-[#4B5563] dark:text-[#A1A1AA] leading-relaxed">
                <p>
                  Top Supplements Online started with a practical frustration: consumers and clinicians alike struggled to verify how raw botanical extracts were sourced, standardized, and purified behind glossy supplement labels.
                </p>
                <p>
                  Instead of hiding behind proprietary blends, we engineered a platform where formulation science and web architecture meet. Each botanical release ships alongside its own isolated subdomain microsite—exposing chromatography summaries, chelation ratios, and real-world dosing protocols.
                </p>
                <p>
                  From supercritical CO2 extraction to WebP-optimized digital product experiences, our multidisciplinary team ensures both physical potency and digital clarity live up to clinical scrutiny.
                </p>
              </div>
            </motion.div>

            {/* Right Visual + Floating Info Card */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.6, delay: 0.08, ease: EXPO }}
              className="lg:col-span-6 relative"
              onMouseEnter={() => setStoryHovered(true)}
              onMouseLeave={() => setStoryHovered(false)}
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F3F4F6] dark:bg-[#121214]">
                <img
                  src="https://images.unsplash.com/photo-1582719471384-894fbb16e074?auto=format&fit=crop&w=1200&q=80"
                  alt="Botanical laboratory extraction and verification glassware"
                  className={`h-full w-full object-cover transition-transform duration-700 ease-out ${
                    storyHovered ? "scale-[1.04]" : "scale-100"
                  }`}
                />
              </div>

              {/* Floating Info Card */}
              <div className="mt-4 sm:mt-0 sm:absolute sm:-bottom-6 sm:left-6 sm:right-6 rounded-2xl border border-[#E5E7EB] dark:border-[#27272A] bg-white/95 dark:bg-[#18181B]/95 backdrop-blur-md p-4 sm:p-5 shadow-lg flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#111827] text-white dark:bg-white dark:text-[#111827] shrink-0">
                    <Microscope className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-[#111827] dark:text-[#F9FAFB]">
                      Analytical Assay Transparency
                    </p>
                    <p className="text-[11px] text-[#6B7280] dark:text-[#A1A1AA]">
                      Independent ICP-MS heavy metal &amp; potency testing
                    </p>
                  </div>
                </div>
                <Link
                  href="/ingredients"
                  className="text-xs font-semibold text-[#111827] dark:text-white hover:underline inline-flex items-center gap-1"
                >
                  <span>Browse index</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </motion.div>
          </div>
        </section>

        {/* ============================================================ */}
        {/* 3. MISSION AND VISION                                        */}
        {/* ============================================================ */}
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, ease: EXPO }}
              className="rounded-3xl bg-[#111827] dark:bg-[#F9FAFB] text-white dark:text-[#111827] p-8 sm:p-10 flex flex-col justify-between gap-8"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 dark:bg-[#111827]/10">
                <Compass className="h-6 w-6" />
              </div>
              <div className="space-y-3">
                <span className="text-[11px] font-bold tracking-[0.16em] uppercase opacity-70">
                  Our Mission
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                  Clinical Potency Without Mystery
                </h2>
                <p className="text-sm sm:text-base opacity-80 leading-relaxed">
                  To formulate bioavailable supplements free of synthetic fillers and deliver every product alongside clear, verifiable research monographs—empowering practitioners and everyday individuals to make informed nutritional decisions.
                </p>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, delay: 0.08, ease: EXPO }}
              className="rounded-3xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#121214] p-8 sm:p-10 flex flex-col justify-between gap-8"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#18181B] text-[#111827] dark:text-[#F9FAFB]">
                <Eye className="h-6 w-6" />
              </div>
              <div className="space-y-3">
                <span className="text-[11px] font-bold tracking-[0.16em] uppercase text-[#6B7280] dark:text-[#A1A1AA]">
                  Our Vision
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111827] dark:text-[#F9FAFB]">
                  Open Scientific Proof for Every Formula
                </h2>
                <p className="text-sm sm:text-base text-[#6B7280] dark:text-[#A1A1AA] leading-relaxed">
                  We envision a botanical nutrition landscape where every supplement carries an accessible digital dossier—connecting soil provenance, extraction kinetics, and peer-reviewed trials directly to the people who rely on them.
                </p>
              </div>
            </motion.div>
          </div>
        </section>

        {/* ============================================================ */}
        {/* 4. COMPANY STATISTICS (ANIMATED BENTO)                       */}
        {/* ============================================================ */}
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {metricTiles.map((m) => (
              <div
                key={m.label}
                className="rounded-2xl border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] p-6 space-y-2 transition-colors hover:border-[#D1D5DB] dark:hover:border-[#3F3F46]"
              >
                <div className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#111827] dark:text-[#F9FAFB]">
                  <AnimatedStatNumber value={m.value} suffix={m.suffix} />
                </div>
                <div className="text-sm font-semibold text-[#111827] dark:text-[#F9FAFB]">
                  {m.label}
                </div>
                <p className="text-xs text-[#6B7280] dark:text-[#A1A1AA]">{m.note}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ============================================================ */}
        {/* 5. OUR CORE VALUES                                           */}
        {/* ============================================================ */}
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-20 border-t border-[#E5E7EB] dark:border-[#27272A]">
          <div className="max-w-2xl space-y-2.5 mb-12">
            <span className="text-[11px] font-bold tracking-[0.18em] uppercase text-[#6B7280] dark:text-[#A1A1AA]">
              PRINCIPLES
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#111827] dark:text-[#F9FAFB]">
              Our Core Values
            </h2>
            <p className="text-sm sm:text-base text-[#6B7280] dark:text-[#A1A1AA]">
              Every botanical formulation and engineering decision is anchored by six non-negotiable standards.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {CORE_VALUES.map((val) => {
              const Icon = val.icon;
              return (
                <div
                  key={val.title}
                  className="group rounded-3xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#121214] p-7 space-y-4 transition-all duration-200 hover:-translate-y-1 hover:bg-white dark:hover:bg-[#18181B] hover:shadow-sm"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#18181B] text-[#111827] dark:text-[#F9FAFB] transition-colors group-hover:bg-[#111827] group-hover:text-white dark:group-hover:bg-white dark:group-hover:text-[#111827]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-lg font-bold text-[#111827] dark:text-[#F9FAFB]">
                    {val.title}
                  </h3>
                  <p className="text-sm text-[#6B7280] dark:text-[#A1A1AA] leading-relaxed">
                    {val.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* ============================================================ */}
        {/* 6. OUR JOURNEY / COMPANY TIMELINE                            */}
        {/* ============================================================ */}
        <section
          id="journey"
          className="scroll-mt-20 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-20 border-t border-[#E5E7EB] dark:border-[#27272A]"
        >
          <div className="max-w-2xl space-y-2.5 mb-12">
            <span className="text-[11px] font-bold tracking-[0.18em] uppercase text-[#6B7280] dark:text-[#A1A1AA]">
              OUR JOURNEY
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#111827] dark:text-[#F9FAFB]">
              Evolution of the Platform
            </h2>
            <p className="text-sm sm:text-base text-[#6B7280] dark:text-[#A1A1AA]">
              Key development phases behind our extraction standards, subdomain hosting, and research library.
            </p>
          </div>

          <div className="relative space-y-8 before:absolute before:left-[19px] before:top-2 before:bottom-2 before:w-px before:bg-[#E5E7EB] dark:before:bg-[#27272A] md:before:left-1/2">
            {EDITABLE_TIMELINE.map((item, idx) => {
              const isLeft = idx % 2 === 0;
              return (
                <motion.div
                  key={item.year}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.5, ease: EXPO }}
                  className="relative flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pl-12 md:pl-0"
                >
                  {/* Timeline node */}
                  <div className="absolute left-2.5 top-2 md:left-1/2 md:-translate-x-1/2 md:top-1/2 md:-translate-y-1/2 h-4 w-4 rounded-full border-4 border-white dark:border-[#09090B] bg-[#111827] dark:bg-white shadow-xs z-10" />

                  <div
                    className={`w-full md:w-[46%] ${
                      isLeft ? "md:pr-4 md:text-left" : "md:order-2 md:pl-4"
                    }`}
                  >
                    <div className="rounded-3xl border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] p-6 space-y-3 shadow-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-full bg-[#F3F4F6] dark:bg-[#18181B] px-3 py-1 text-xs font-bold text-[#111827] dark:text-[#F9FAFB] tabular-nums">
                          {item.year}
                        </span>
                        <span className="text-[11px] font-semibold text-[#6B7280] dark:text-[#A1A1AA]">
                          {item.phase}
                        </span>
                      </div>
                      <h3 className="text-lg font-bold text-[#111827] dark:text-[#F9FAFB]">
                        {item.title}
                      </h3>
                      <p className="text-sm text-[#6B7280] dark:text-[#A1A1AA] leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </div>

                  <div
                    className={`hidden md:block w-[46%] ${
                      isLeft ? "md:order-2 md:pl-4" : "md:pr-4"
                    }`}
                  >
                    <div className="aspect-[16/9] overflow-hidden rounded-2xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F3F4F6] dark:bg-[#18181B]">
                      <img
                        src={item.image}
                        alt={item.title}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* ============================================================ */}
        {/* 7. MEET OUR TEAM                                             */}
        {/* ============================================================ */}
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-20 border-t border-[#E5E7EB] dark:border-[#27272A]">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div className="max-w-2xl space-y-2.5">
              <span className="text-[11px] font-bold tracking-[0.18em] uppercase text-[#6B7280] dark:text-[#A1A1AA]">
                TEAM &amp; RESEARCHERS
              </span>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#111827] dark:text-[#F9FAFB]">
                The People Behind Our Work.
              </h2>
              <p className="text-sm sm:text-base text-[#6B7280] dark:text-[#A1A1AA]">
                Formulation scientists, analytical chemists, and editorial specialists curating every monograph.
              </p>
            </div>
            <Link
              href="/authors"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#111827] dark:text-white hover:underline shrink-0"
            >
              <span>View all contributors</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {teamToDisplay.slice(0, 6).map((member) => {
              const initials = member.name
                .split(/\s+/)
                .filter(Boolean)
                .slice(0, 2)
                .map((w) => w.charAt(0).toUpperCase())
                .join("");

              return (
                <article
                  key={member.id}
                  className="group rounded-3xl border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] overflow-hidden flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 hover:shadow-sm"
                >
                  <div>
                    <div className="aspect-[4/3] w-full overflow-hidden bg-[#F3F4F6] dark:bg-[#18181B]">
                      {member.avatarUrl ? (
                        <img
                          src={member.avatarUrl}
                          alt={member.name}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="h-full w-full flex items-center justify-center bg-[#111827] dark:bg-[#18181B] text-white text-3xl font-bold">
                          {initials}
                        </div>
                      )}
                    </div>

                    <div className="p-6 space-y-2">
                      <h3 className="text-lg font-bold text-[#111827] dark:text-[#F9FAFB]">
                        {member.slug ? (
                          <Link href={`/authors/${member.slug}`} className="hover:underline">
                            {member.name}
                          </Link>
                        ) : (
                          member.name
                        )}
                      </h3>
                      {member.expertise && (
                        <p className="text-xs font-semibold text-[#6B7280] dark:text-[#A1A1AA]">
                          {member.expertise}
                        </p>
                      )}
                      {member.bio && (
                        <p className="pt-1 text-sm text-[#4B5563] dark:text-[#A1A1AA] leading-relaxed line-clamp-3">
                          {member.bio}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="px-6 pb-6 pt-3 border-t border-[#E5E7EB] dark:border-[#27272A] flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      {member.socials.linkedin && (
                        <a
                          href={member.socials.linkedin}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`${member.name} LinkedIn`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#F3F4F6] dark:bg-[#18181B] text-[#6B7280] hover:text-[#111827] dark:hover:text-white transition-colors"
                        >
                          <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
                            <rect width="4" height="12" x="2" y="9" />
                            <circle cx="4" cy="4" r="2" />
                          </svg>
                        </a>
                      )}
                      {member.socials.twitter && (
                        <a
                          href={member.socials.twitter}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`${member.name} X`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#F3F4F6] dark:bg-[#18181B] text-[#6B7280] hover:text-[#111827] dark:hover:text-white transition-colors"
                        >
                          <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M4 4l11.733 16h4.267l-11.733 -16z" />
                            <path d="M4 20l6.768 -6.768m2.46 -2.46l6.772 -6.772" />
                          </svg>
                        </a>
                      )}
                    </div>

                    {member.slug ? (
                      <Link
                        href={`/authors/${member.slug}`}
                        className="inline-flex items-center gap-1 font-semibold text-[#111827] dark:text-[#F9FAFB] hover:underline"
                      >
                        <span>Profile</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                    ) : (
                      <span className="text-[#6B7280] dark:text-[#A1A1AA]">Advisory Team</span>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* ============================================================ */}
        {/* 8. OUR WORKING PROCESS                                       */}
        {/* ============================================================ */}
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-20 border-t border-[#E5E7EB] dark:border-[#27272A]">
          <div className="max-w-2xl space-y-2.5 mb-12">
            <span className="text-[11px] font-bold tracking-[0.18em] uppercase text-[#6B7280] dark:text-[#A1A1AA]">
              HOW WE WORK
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#111827] dark:text-[#F9FAFB]">
              Our Working Process
            </h2>
          </div>

          <div className="relative grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {WORK_PROCESS.map((step) => (
              <div
                key={step.step}
                className="relative rounded-3xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#121214] p-7 space-y-4"
              >
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#111827] text-white dark:bg-white dark:text-[#111827] text-xs font-bold tabular-nums">
                  {step.step}
                </span>
                <h3 className="text-lg font-bold text-[#111827] dark:text-[#F9FAFB]">
                  {step.title}
                </h3>
                <p className="text-sm text-[#6B7280] dark:text-[#A1A1AA] leading-relaxed">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* ============================================================ */}
        {/* 9. WHY CHOOSE US (ASYMMETRIC BENTO GRID)                     */}
        {/* ============================================================ */}
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-20 border-t border-[#E5E7EB] dark:border-[#27272A]">
          <div className="max-w-2xl space-y-2.5 mb-12">
            <span className="text-[11px] font-bold tracking-[0.18em] uppercase text-[#6B7280] dark:text-[#A1A1AA]">
              THE DIFFERENCE
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#111827] dark:text-[#F9FAFB]">
              Why Choose Top Supplements Online
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-6 gap-5">
            <div className="md:col-span-3 rounded-3xl border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] p-7 space-y-3 hover:border-[#D1D5DB] dark:hover:border-[#3F3F46] transition-colors">
              <Zap className="h-6 w-6 text-[#111827] dark:text-white" />
              <h3 className="text-lg font-bold text-[#111827] dark:text-[#F9FAFB]">
                Solvent-Free Supercritical CO2 Extraction
              </h3>
              <p className="text-sm text-[#6B7280] dark:text-[#A1A1AA] leading-relaxed">
                Temperature-controlled CO2 and purified water extraction preserve heat-sensitive terpenes and adaptogenic active markers without chemical residues.
              </p>
            </div>

            <div className="md:col-span-3 rounded-3xl border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] p-7 space-y-3 hover:border-[#D1D5DB] dark:hover:border-[#3F3F46] transition-colors">
              <Layers className="h-6 w-6 text-[#111827] dark:text-white" />
              <h3 className="text-lg font-bold text-[#111827] dark:text-[#F9FAFB]">
                Dedicated Microsite Architecture
              </h3>
              <p className="text-sm text-[#6B7280] dark:text-[#A1A1AA] leading-relaxed">
                Every product hosts its own fast static subdomain—packaging lab trials, stability notes, and WebP artwork independently without slow bloat.
              </p>
            </div>

            <div className="md:col-span-2 rounded-3xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#121214] p-6 space-y-3">
              <ShieldCheck className="h-5 w-5 text-[#10B981]" />
              <h3 className="text-base font-bold text-[#111827] dark:text-[#F9FAFB]">
                Triple-Batch Verification
              </h3>
              <p className="text-xs sm:text-sm text-[#6B7280] dark:text-[#A1A1AA] leading-relaxed">
                Independent lab testing for heavy metals, pesticides, and active standardized potency.
              </p>
            </div>

            <div className="md:col-span-2 rounded-3xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#121214] p-6 space-y-3">
              <FlaskConical className="h-5 w-5 text-[#111827] dark:text-white" />
              <h3 className="text-base font-bold text-[#111827] dark:text-[#F9FAFB]">
                Zero Synthetic Binders
              </h3>
              <p className="text-xs sm:text-sm text-[#6B7280] dark:text-[#A1A1AA] leading-relaxed">
                No magnesium stearate, silicon dioxide, titanium dioxide, or artificial stabilizers.
              </p>
            </div>

            <div className="md:col-span-2 rounded-3xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#121214] p-6 space-y-3">
              <BookOpen className="h-5 w-5 text-[#111827] dark:text-white" />
              <h3 className="text-base font-bold text-[#111827] dark:text-[#F9FAFB]">
                Open Research Library
              </h3>
              <p className="text-xs sm:text-sm text-[#6B7280] dark:text-[#A1A1AA] leading-relaxed">
                Peer-checked monographs linking raw ingredients directly to human pharmacokinetic mechanisms.
              </p>
            </div>
          </div>
        </section>

        {/* ============================================================ */}
        {/* 10. CLIENT TESTIMONIALS                                      */}
        {/* ============================================================ */}
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-20 border-t border-[#E5E7EB] dark:border-[#27272A]">
          <div className="max-w-2xl space-y-2.5 mb-12">
            <span className="text-[11px] font-bold tracking-[0.18em] uppercase text-[#6B7280] dark:text-[#A1A1AA]">
              PERSPECTIVES
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#111827] dark:text-[#F9FAFB]">
              Trusted by Practitioners &amp; Partners
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {SAMPLE_TESTIMONIALS.map((t) => (
              <div
                key={t.name}
                className="rounded-3xl border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] p-7 flex flex-col justify-between gap-6"
              >
                <div className="space-y-4">
                  <Quote className="h-5 w-5 text-[#D1D5DB] dark:text-[#3F3F46]" />
                  <p className="text-sm text-[#4B5563] dark:text-[#D4D4D8] leading-relaxed">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                </div>

                <div className="flex items-center gap-3 pt-4 border-t border-[#E5E7EB] dark:border-[#27272A]">
                  <img
                    src={t.avatar}
                    alt={t.name}
                    className="h-10 w-10 rounded-full object-cover border border-[#E5E7EB] dark:border-[#27272A]"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#111827] dark:text-[#F9FAFB] truncate">
                      {t.name}
                    </p>
                    <p className="text-[11px] text-[#6B7280] dark:text-[#A1A1AA] truncate">
                      {t.role} · {t.org}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ============================================================ */}
        {/* 11. FINAL CTA SECTION                                        */}
        {/* ============================================================ */}
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-6">
          <div className="relative overflow-hidden rounded-3xl bg-[#111827] dark:bg-[#121214] border border-[#27272A] p-8 sm:p-14 lg:p-16 text-center text-white">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-72 w-96 rounded-full bg-white/[0.06] blur-3xl"
            />
            <div className="relative z-10 mx-auto max-w-2xl space-y-5">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1 text-xs font-medium text-gray-200">
                <Sparkles className="h-3.5 w-3.5 text-[#10B981]" />
                <span>Start a Collaboration</span>
              </div>

              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
                Let&apos;s Build Something Meaningful Together.
              </h2>

              <p className="text-sm sm:text-base text-gray-300 leading-relaxed">
                We believe great things happen when people come together with shared ideas and ambitions.
              </p>

              <div className="pt-2 flex flex-wrap items-center justify-center gap-3.5">
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 rounded-full bg-white hover:bg-gray-100 px-6 py-3 text-sm font-semibold text-[#111827] shadow-xs transition-all"
                >
                  <span>Contact Us</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/products"
                  className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 hover:bg-white/10 px-6 py-3 text-sm font-semibold text-white transition-colors"
                >
                  <span>Explore Our Services</span>
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </div>
    </MotionConfig>
  );
}
