"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, BookOpen, Globe, Mail } from "lucide-react";

export type SocialIconName =
  | "twitter"
  | "github"
  | "linkedin"
  | "instagram"
  | "youtube"
  | "facebook"
  | "orcid"
  | "website"
  | "mail";

export interface SocialLink {
  id: string;
  icon?: React.ElementType | SocialIconName;
  label: string;
  href: string;
}

export interface ActionButtonProps {
  text: string;
  href: string;
}

export interface GlassmorphismProfileCardProps {
  avatarUrl?: string | null;
  name: string;
  title: string;
  bio: string;
  socialLinks?: SocialLink[];
  actionButton?: ActionButtonProps;
  tags?: string[];
  metaText?: string;
  profileHref?: string;
}

function BrandIcon({
  name,
  className = "",
}: {
  name: SocialIconName;
  className?: string;
}) {
  switch (name) {
    case "twitter":
      return (
        <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M4 4l11.733 16h4.267l-11.733 -16z" />
          <path d="M4 20l6.768 -6.768m2.46 -2.46l6.772 -6.772" />
        </svg>
      );
    case "linkedin":
      return (
        <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
          <rect width="4" height="12" x="2" y="9" />
          <circle cx="4" cy="4" r="2" />
        </svg>
      );
    case "github":
      return (
        <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
          <path d="M9 18c-4.51 2-5-2-7-2" />
        </svg>
      );
    case "instagram":
      return (
        <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
          <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
          <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
        </svg>
      );
    case "youtube":
      return (
        <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
          <path d="m10 15 5-3-5-3v6Z" />
        </svg>
      );
    case "facebook":
      return (
        <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
        </svg>
      );
    case "orcid":
      return <BookOpen size={17} className={className} aria-hidden="true" />;
    case "mail":
      return <Mail size={17} className={className} aria-hidden="true" />;
    default:
      return <Globe size={17} className={className} aria-hidden="true" />;
  }
}

export function Component() {
  return (
    <div className="flex items-center justify-center min-h-screen p-4 font-sans bg-background transition-colors duration-500 sm:p-8 w-full">
      <ProfileCardDemo />
    </div>
  );
}

const ProfileCardDemo = () => {
  const cardProps: GlassmorphismProfileCardProps = {
    avatarUrl:
      "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=400&q=80",
    name: "Dr. Elena Vance",
    title: "Clinical Nutrition Researcher",
    bio: "Investigating liposomal bioavailability, adaptogenic pharmacognosy, and assay-verified botanical formulations.",
    socialLinks: [
      { id: "linkedin", icon: "linkedin", label: "LinkedIn", href: "#" },
      { id: "twitter", icon: "twitter", label: "Twitter", href: "#" },
      { id: "website", icon: "website", label: "Research", href: "#" },
    ],
    actionButton: {
      text: "View Profile",
      href: "/authors",
    },
  };

  return <GlassmorphismProfileCard {...cardProps} />;
};

export function GlassmorphismProfileCard({
  avatarUrl,
  name,
  title,
  bio,
  socialLinks = [],
  actionButton,
  tags = [],
  metaText,
  profileHref,
}: GlassmorphismProfileCardProps) {
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);
  const [imgFailed, setImgFailed] = useState(false);

  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p.charAt(0).toUpperCase())
    .join("");

  return (
    <div className="relative w-full h-full flex flex-col">
      <div className="relative flex-1 flex flex-col items-center justify-between p-7 sm:p-8 rounded-3xl border transition-all duration-300 ease-out backdrop-blur-xl bg-white/80 dark:bg-[#121214]/85 border-[#E5E7EB] dark:border-[#27272A] shadow-[0_8px_32px_rgba(0,0,0,0.06)] dark:shadow-[0_12px_36px_rgba(0,0,0,0.45)] hover:border-[#D1D5DB] dark:hover:border-[#3F3F46]">
        <div className="w-full flex flex-col items-center">
          {/* Avatar */}
          <div className="w-24 h-24 mb-4 rounded-full p-1 border-2 border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#18181B] overflow-hidden shrink-0">
            {avatarUrl && !imgFailed ? (
              <img
                src={avatarUrl}
                alt={`${name}'s Avatar`}
                className="w-full h-full rounded-full object-cover"
                onError={() => setImgFailed(true)}
              />
            ) : (
              <div className="w-full h-full rounded-full bg-[#111827] dark:bg-[#F9FAFB] text-white dark:text-[#111827] flex items-center justify-center text-xl font-bold tracking-tight">
                {initials || "A"}
              </div>
            )}
          </div>

          {/* Name & Title */}
          {profileHref ? (
            <Link
              href={profileHref}
              className="text-xl font-bold text-[#111827] dark:text-[#F9FAFB] text-center hover:underline underline-offset-4"
            >
              {name}
            </Link>
          ) : (
            <h2 className="text-xl font-bold text-[#111827] dark:text-[#F9FAFB] text-center">
              {name}
            </h2>
          )}

          {title && (
            <p className="mt-1 text-xs sm:text-sm font-medium text-[#6B7280] dark:text-[#A1A1AA] text-center">
              {title}
            </p>
          )}

          {/* Optional Expertise Pills */}
          {tags.length > 0 && (
            <div className="mt-3 flex flex-wrap justify-center gap-1.5">
              {tags.slice(0, 3).map((tag) => (
                <span
                  key={tag}
                  className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#F3F4F6] dark:bg-[#18181B] border border-[#E5E7EB] dark:border-[#27272A] text-[#4B5563] dark:text-[#D4D4D8]"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}

          {/* Bio */}
          {bio && (
            <p className="mt-4 text-center text-sm leading-relaxed text-[#4B5563] dark:text-[#A1A1AA] line-clamp-3">
              {bio}
            </p>
          )}
        </div>

        <div className="w-full flex flex-col items-center">
          <div className="w-1/2 h-px my-6 rounded-full bg-[#E5E7EB] dark:bg-[#27272A]" />

          {/* Social Links */}
          {socialLinks.length > 0 && (
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              {socialLinks.map((item) => (
                <SocialButton
                  key={item.id}
                  item={item}
                  setHoveredItem={setHoveredItem}
                  hoveredItem={hoveredItem}
                />
              ))}
            </div>
          )}

          {metaText && (
            <p className="mt-4 text-xs font-medium text-[#6B7280] dark:text-[#A1A1AA]">
              {metaText}
            </p>
          )}

          {actionButton && <ActionButton action={actionButton} />}
        </div>
      </div>

      {/* Subtle ambient glass sheen */}
      <div
        aria-hidden="true"
        className="absolute inset-0 rounded-3xl -z-10 transition-all duration-500 ease-out blur-2xl opacity-25 bg-gradient-to-br from-zinc-300/60 via-transparent to-zinc-400/50 dark:from-white/10 dark:to-zinc-600/20 pointer-events-none"
      />
    </div>
  );
}

function SocialButton({
  item,
  setHoveredItem,
  hoveredItem,
}: {
  item: SocialLink;
  setHoveredItem: (id: string | null) => void;
  hoveredItem: string | null;
}) {
  const iconClass =
    "transition-all duration-200 ease-out text-[#6B7280] dark:text-[#A1A1AA] group-hover:text-[#111827] dark:group-hover:text-[#F9FAFB]";

  const CustomIcon =
    item.icon && typeof item.icon !== "string" ? item.icon : null;
  const iconName: SocialIconName =
    typeof item.icon === "string"
      ? (item.icon as SocialIconName)
      : (item.id as SocialIconName) || "website";

  const isExternal = /^https?:\/\//i.test(item.href);

  return (
    <div className="relative">
      <a
        href={item.href}
        target={isExternal ? "_blank" : undefined}
        rel={isExternal ? "noreferrer" : undefined}
        className="relative flex items-center justify-center w-10 h-10 rounded-full transition-all duration-300 ease-out group overflow-hidden bg-[#F3F4F6] hover:bg-[#E5E7EB] dark:bg-[#18181B] dark:hover:bg-[#27272A] border border-[#E5E7EB]/80 dark:border-[#27272A]"
        onMouseEnter={() => setHoveredItem(item.id)}
        onMouseLeave={() => setHoveredItem(null)}
        aria-label={item.label}
      >
        <div className="relative z-10 flex items-center justify-center">
          {CustomIcon ? (
            <CustomIcon size={17} className={iconClass} />
          ) : (
            <BrandIcon name={iconName} className={iconClass} />
          )}
        </div>
      </a>
      <Tooltip item={item} hoveredItem={hoveredItem} />
    </div>
  );
}

function ActionButton({ action }: { action: ActionButtonProps }) {
  const isInternal = action.href.startsWith("/");
  const className =
    "inline-flex items-center gap-2 px-6 py-2.5 mt-6 rounded-full font-semibold text-xs sm:text-sm backdrop-blur-sm transition-all duration-300 ease-out hover:scale-[1.03] active:scale-95 group bg-[#111827] text-white hover:bg-[#1F2937] dark:bg-[#F9FAFB] dark:text-[#111827] dark:hover:bg-[#E5E7EB] shadow-[0_4px_20px_rgba(0,0,0,0.12)]";

  const inner = (
    <>
      <span>{action.text}</span>
      <ArrowUpRight
        size={15}
        className="transition-transform duration-300 ease-out group-hover:rotate-45"
      />
    </>
  );

  if (isInternal) {
    return (
      <Link href={action.href} className={className}>
        {inner}
      </Link>
    );
  }

  return (
    <a href={action.href} target="_blank" rel="noreferrer" className={className}>
      {inner}
    </a>
  );
}

function Tooltip({
  item,
  hoveredItem,
}: {
  item: SocialLink;
  hoveredItem: string | null;
}) {
  return (
    <div
      role="tooltip"
      className={`absolute -top-11 left-1/2 -translate-x-1/2 z-50 px-2.5 py-1 rounded-lg backdrop-blur-md border text-[11px] font-medium whitespace-nowrap transition-all duration-200 ease-out pointer-events-none bg-white dark:bg-[#18181B] text-[#111827] dark:text-[#F9FAFB] border-[#E5E7EB] dark:border-[#27272A] shadow-md ${
        hoveredItem === item.id
          ? "opacity-100 translate-y-0"
          : "opacity-0 translate-y-1.5"
      }`}
    >
      {item.label}
      <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 rotate-45 bg-white dark:bg-[#18181B] border-b border-r border-[#E5E7EB] dark:border-[#27272A]" />
    </div>
  );
}

export default GlassmorphismProfileCard;
