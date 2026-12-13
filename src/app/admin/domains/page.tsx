import { Network, ShieldCheck } from "lucide-react";
import { SITE_DOMAIN } from "@/lib/domain";

export default function AdminDomainsPage() {
  return (
    <div className="space-y-8 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#111827] dark:text-[#F9FAFB] flex items-center gap-2.5">
          <Network className="h-6 w-6 text-[#6B7280] dark:text-[#A1A1AA]" />
          Wildcard Subdomains & DNS Infrastructure
        </h1>
        <p className="mt-1 text-sm text-[#6B7280] dark:text-[#A1A1AA] leading-relaxed">
          Configure DNS records so automatic product subdomains (*.{SITE_DOMAIN}) route directly to your server.
        </p>
      </div>

      {/* DNS Setup Guide Card */}
      <div className="rounded-2xl border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] p-6 sm:p-8 space-y-6 shadow-xs">
        <div className="flex items-center gap-3 text-[#059669] dark:text-[#10B981]">
          <ShieldCheck className="h-5 w-5" />
          <h2 className="text-base font-bold text-[#111827] dark:text-[#F9FAFB]">Recommended Wildcard DNS Records</h2>
        </div>
        <p className="text-sm text-[#6B7280] dark:text-[#A1A1AA] leading-relaxed max-w-2xl">
          Add these records in Cloudflare or your DNS registrar pointing to your VPS IP address. Every deployed supplement subdomain resolves automatically without manual DNS edits.
        </p>

        <div className="rounded-xl border border-[#E5E7EB] dark:border-[#27272A] bg-[#F9FAFB] dark:bg-[#09090B] overflow-hidden font-mono text-xs">
          <div className="grid grid-cols-3 bg-[#F3F4F6] dark:bg-[#18181B] px-4 py-3 text-[#6B7280] dark:text-[#A1A1AA] font-semibold">
            <span>Type</span>
            <span>Host / Name</span>
            <span>Target / Value</span>
          </div>
          <div className="divide-y divide-[#E5E7EB] dark:divide-[#27272A]">
            <div className="grid grid-cols-3 px-4 py-3 text-[#111827] dark:text-[#F9FAFB]">
              <span className="font-bold">A</span>
              <span>@</span>
              <span className="text-[#059669] dark:text-[#10B981]">YOUR_SERVER_IP</span>
            </div>
            <div className="grid grid-cols-3 px-4 py-3 text-[#111827] dark:text-[#F9FAFB]">
              <span className="font-bold">A</span>
              <span>* (Wildcard)</span>
              <span className="text-[#059669] dark:text-[#10B981]">YOUR_SERVER_IP</span>
            </div>
            <div className="grid grid-cols-3 px-4 py-3 text-[#111827] dark:text-[#F9FAFB]">
              <span className="font-bold">CNAME</span>
              <span>www</span>
              <span>{SITE_DOMAIN}</span>
            </div>
          </div>
        </div>
      </div>

      {/* SSL summary */}
      <div className="rounded-2xl border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] p-6 space-y-4 shadow-xs">
        <h3 className="text-sm font-bold text-[#111827] dark:text-[#F9FAFB]">Wildcard SSL Certificate</h3>
        <p className="text-sm text-[#6B7280] dark:text-[#A1A1AA] leading-relaxed max-w-2xl">
          For HTTPS across all *.{SITE_DOMAIN} product subdomains, issue a wildcard certificate via Certbot DNS challenge:
        </p>
        <pre className="rounded-xl bg-[#111827] dark:bg-[#09090B] border border-[#27272A] p-4 font-mono text-xs text-[#F9FAFB] overflow-x-auto">
          certbot certonly --dns-cloudflare --dns-cloudflare-credentials /root/.secrets/cloudflare.ini -d {SITE_DOMAIN} -d &apos;*.{SITE_DOMAIN}&apos;
        </pre>
      </div>
    </div>
  );
}
