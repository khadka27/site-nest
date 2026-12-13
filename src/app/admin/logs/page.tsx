import { prisma } from "@/lib/prisma";
import { ScrollText } from "lucide-react";
import { formatDate } from "@/lib/utils";

export default async function AdminLogsPage() {
  const logs = await prisma.activityLog.findMany({
    include: {
      user: { select: { name: true, email: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#111827] dark:text-[#F9FAFB] flex items-center gap-2.5">
          <ScrollText className="h-6 w-6 text-[#6B7280] dark:text-[#A1A1AA]" />
          Audit & Deployment Activity Logs
        </h1>
        <p className="mt-1 text-sm text-[#6B7280] dark:text-[#A1A1AA] leading-relaxed">
          Immutable audit log of deployments, rollbacks, sign-ins, and administrative actions.
        </p>
      </div>

      <div className="rounded-2xl border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] overflow-x-auto shadow-xs">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#F9FAFB] dark:bg-[#18181B] border-b border-[#E5E7EB] dark:border-[#27272A] text-[#6B7280] dark:text-[#A1A1AA] text-xs font-semibold">
            <tr>
              <th className="px-5 py-3.5">Action</th>
              <th className="px-5 py-3.5">User</th>
              <th className="px-5 py-3.5">Metadata</th>
              <th className="px-5 py-3.5">Timestamp</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E7EB] dark:divide-[#27272A] text-xs">
            {logs.map((log) => (
              <tr key={log.id} className="hover:bg-[#F9FAFB] dark:hover:bg-[#18181B]/60 transition-colors">
                <td className="px-5 py-3.5 font-mono font-semibold text-[#111827] dark:text-[#F9FAFB]">
                  {log.action}
                </td>
                <td className="px-5 py-3.5">
                  <p className="text-[#111827] dark:text-[#F9FAFB] font-medium">{log.user?.name || "System"}</p>
                  <p className="text-[11px] text-[#6B7280] dark:text-[#A1A1AA]">{log.user?.email}</p>
                </td>
                <td className="px-5 py-3.5 font-mono text-[11px] text-[#6B7280] dark:text-[#A1A1AA] max-w-md truncate">
                  {log.metadata ? JSON.stringify(log.metadata) : "—"}
                </td>
                <td className="px-5 py-3.5 text-[#6B7280] dark:text-[#A1A1AA] font-mono whitespace-nowrap">
                  {formatDate(log.createdAt)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
