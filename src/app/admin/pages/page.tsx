import { prisma } from "@/lib/prisma";
import { FileText } from "lucide-react";
import { formatDate } from "@/lib/utils";

export default async function AdminPagesPage() {
  const pages = await prisma.page.findMany({
    orderBy: { updatedAt: "desc" },
  });

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#111827] dark:text-[#F9FAFB] flex items-center gap-2.5">
          <FileText className="h-6 w-6 text-[#6B7280] dark:text-[#A1A1AA]" />
          Static CMS Pages
        </h1>
        <p className="mt-1 text-sm text-[#6B7280] dark:text-[#A1A1AA] leading-relaxed">
          Platform documents including Terms of Service, Privacy Policy, and editorial pages.
        </p>
      </div>

      <div className="rounded-2xl border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] overflow-hidden divide-y divide-[#E5E7EB] dark:divide-[#27272A] shadow-xs">
        {pages.length === 0 ? (
          <div className="p-12 text-center text-sm text-[#6B7280] dark:text-[#A1A1AA]">
            No custom CMS pages configured yet. Built-in routes serve About, Terms, and Privacy directly.
          </div>
        ) : (
          pages.map((p) => (
            <div key={p.id} className="p-5 flex items-center justify-between text-xs gap-4">
              <div>
                <p className="font-semibold text-[#111827] dark:text-[#F9FAFB] text-sm">{p.title}</p>
                <p className="font-mono text-[#6B7280] dark:text-[#A1A1AA] mt-0.5">/{p.slug}</p>
              </div>
              <div className="flex items-center gap-4 shrink-0">
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                    p.published
                      ? "bg-[#ECFDF5] dark:bg-[#10B981]/10 text-[#059669] dark:text-[#10B981] border border-[#10B981]/30"
                      : "bg-[#F3F4F6] dark:bg-[#18181B] text-[#6B7280] dark:text-[#A1A1AA]"
                  }`}
                >
                  {p.published ? "Published" : "Draft"}
                </span>
                <span className="text-[#6B7280] dark:text-[#A1A1AA]">{formatDate(p.updatedAt)}</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
