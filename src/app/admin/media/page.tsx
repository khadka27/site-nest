import { prisma } from "@/lib/prisma";
import { Image as ImageIcon } from "lucide-react";
import { formatBytes } from "@/lib/utils";

export default async function AdminMediaPage() {
  const media = await prisma.media.findMany({
    orderBy: { createdAt: "desc" },
    take: 24,
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#111827] dark:text-[#F9FAFB] flex items-center gap-2.5">
            <ImageIcon className="h-6 w-6 text-[#6B7280] dark:text-[#A1A1AA]" />
            Media Library
          </h1>
          <p className="mt-1 text-sm text-[#6B7280] dark:text-[#A1A1AA] leading-relaxed">
            Uploaded product packshots, logos, and assets used across storefront sections.
          </p>
        </div>
      </div>

      {media.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] p-14 text-center space-y-2">
          <ImageIcon className="h-8 w-8 text-[#9CA3AF] mx-auto" />
          <p className="text-sm font-semibold text-[#111827] dark:text-[#F9FAFB]">No media assets recorded yet</p>
          <p className="text-xs text-[#6B7280] dark:text-[#A1A1AA]">
            Product packaging images uploaded during site deployment are compressed to WebP and stored automatically.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-4">
          {media.map((item) => (
            <div key={item.id} className="rounded-2xl border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] p-3 space-y-2 shadow-xs">
              <div className="aspect-square bg-[#F3F4F6] dark:bg-[#18181B] rounded-xl flex items-center justify-center text-[#9CA3AF]">
                <ImageIcon className="h-8 w-8" />
              </div>
              <p className="text-xs font-semibold text-[#111827] dark:text-[#F9FAFB] truncate">{item.filename}</p>
              <p className="text-[11px] font-mono text-[#6B7280] dark:text-[#A1A1AA]">{formatBytes(item.size)}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
