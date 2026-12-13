import { Menu } from "lucide-react";

export default function AdminMenusPage() {
  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#111827] dark:text-[#F9FAFB] flex items-center gap-2.5">
          <Menu className="h-6 w-6 text-[#6B7280] dark:text-[#A1A1AA]" />
          Navigation Menus
        </h1>
        <p className="mt-1 text-sm text-[#6B7280] dark:text-[#A1A1AA] leading-relaxed">
          Active navigation structure for the public header and footer.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] p-6 space-y-4 shadow-xs">
          <h2 className="text-sm font-bold text-[#111827] dark:text-[#F9FAFB]">Header Navigation Links</h2>
          <ul className="space-y-2.5 text-sm text-[#4B5563] dark:text-[#D4D4D8] divide-y divide-[#E5E7EB] dark:divide-[#27272A]">
            <li className="pt-2.5 first:pt-0 flex justify-between"><span>Home</span> <span className="font-mono text-xs text-[#6B7280] dark:text-[#A1A1AA]">/</span></li>
            <li className="pt-2.5 flex justify-between"><span>Products</span> <span className="font-mono text-xs text-[#6B7280] dark:text-[#A1A1AA]">/products</span></li>
            <li className="pt-2.5 flex justify-between"><span>About</span> <span className="font-mono text-xs text-[#6B7280] dark:text-[#A1A1AA]">/about</span></li>
            <li className="pt-2.5 flex justify-between"><span>Contact</span> <span className="font-mono text-xs text-[#6B7280] dark:text-[#A1A1AA]">/contact</span></li>
          </ul>
        </div>

        <div className="rounded-2xl border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] p-6 space-y-4 shadow-xs">
          <h2 className="text-sm font-bold text-[#111827] dark:text-[#F9FAFB]">Footer Legal & Resources</h2>
          <ul className="space-y-2.5 text-sm text-[#4B5563] dark:text-[#D4D4D8] divide-y divide-[#E5E7EB] dark:divide-[#27272A]">
            <li className="pt-2.5 first:pt-0 flex justify-between"><span>About Us</span> <span className="font-mono text-xs text-[#6B7280] dark:text-[#A1A1AA]">/about</span></li>
            <li className="pt-2.5 flex justify-between"><span>Terms of Service</span> <span className="font-mono text-xs text-[#6B7280] dark:text-[#A1A1AA]">/terms</span></li>
            <li className="pt-2.5 flex justify-between"><span>Privacy Policy</span> <span className="font-mono text-xs text-[#6B7280] dark:text-[#A1A1AA]">/privacy</span></li>
            <li className="pt-2.5 flex justify-between"><span>Contact</span> <span className="font-mono text-xs text-[#6B7280] dark:text-[#A1A1AA]">/contact</span></li>
          </ul>
        </div>
      </div>
    </div>
  );
}
