"use client";

import { useState } from "react";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import { ChevronDown, HelpCircle } from "lucide-react";

const EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

export interface SeoFaqItem {
  question: string;
  answer: string;
}

export function SeoFaqAccordion({
  heading = "Frequently Asked Questions",
  subheading,
  items,
}: {
  heading?: string;
  subheading?: string;
  items: SeoFaqItem[];
}) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  if (items.length === 0) return null;

  return (
    <MotionConfig reducedMotion="user">
      <section className="space-y-4">
        <div className="space-y-1">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#111827] dark:text-[#F9FAFB] flex items-center gap-2">
            <HelpCircle className="h-5 w-5 text-[#14532D] dark:text-[#84CC16]" />
            <span>{heading}</span>
          </h2>
          {subheading && (
            <p className="text-xs sm:text-sm text-[#6B7280] dark:text-[#A1A1AA]">
              {subheading}
            </p>
          )}
        </div>

        <div className="divide-y divide-[#E5E7EB] dark:divide-[#27272A] rounded-3xl border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] overflow-hidden">
          {items.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={item.question}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="w-full min-h-[52px] flex items-center justify-between gap-4 px-5 sm:px-6 py-4 text-left hover:bg-[#F9FAFB] dark:hover:bg-[#18181B] transition-colors cursor-pointer"
                >
                  <span className="text-sm sm:text-base font-semibold text-[#111827] dark:text-[#F9FAFB]">
                    {item.question}
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[#6B7280] transition-transform duration-300 ${
                      isOpen ? "rotate-180 text-[#14532D] dark:text-[#84CC16]" : ""
                    }`}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.22, ease: EXPO }}
                      className="overflow-hidden"
                    >
                      <p className="px-5 sm:px-6 pb-5 text-sm text-[#4B5563] dark:text-[#A1A1AA] leading-relaxed">
                        {item.answer}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </section>
    </MotionConfig>
  );
}
