"use client";

import { useState, useEffect } from "react";
import { Users, Loader2 } from "lucide-react";
import { formatDate } from "@/lib/utils";
import CustomSelect from "@/components/ui/CustomSelect";

interface UserItem {
  id: string;
  name: string;
  email: string;
  role: "SUPER_ADMIN" | "ADMIN" | "USER";
  createdAt: string;
  _count: { websites: number };
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const fetchUsers = async () => {
    try {
      const res = await fetch("/api/admin/users");
      const data = await res.json();
      if (data.users) setUsers(data.users);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleChangeRole = async (userId: string, newRole: string) => {
    setUpdatingId(userId);
    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: newRole }),
      });

      if (res.ok) {
        setUsers((prev) =>
          prev.map((u) => (u.id === userId ? { ...u, role: newRole as UserItem["role"] } : u))
        );
      } else {
        const data = await res.json();
        alert(data.error || "Failed to update user role");
      }
    } catch {
      alert("Error updating role");
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#111827] dark:text-white" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#111827] dark:text-[#F9FAFB] flex items-center gap-2.5">
          <Users className="h-6 w-6 text-[#6B7280] dark:text-[#A1A1AA]" />
          User Accounts & Access Roles
        </h1>
        <p className="mt-1 text-sm text-[#6B7280] dark:text-[#A1A1AA] leading-relaxed">
          Manage account privileges across User, Admin, and Super Admin access levels.
        </p>
      </div>

      <div className="rounded-2xl border border-[#E5E7EB] dark:border-[#27272A] bg-white dark:bg-[#121214] overflow-visible shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F9FAFB] dark:bg-[#18181B] border-b border-[#E5E7EB] dark:border-[#27272A] text-[#6B7280] dark:text-[#A1A1AA] text-xs font-semibold">
              <tr>
                <th className="px-5 py-3.5">Name</th>
                <th className="px-5 py-3.5">Email</th>
                <th className="px-5 py-3.5">Websites</th>
                <th className="px-5 py-3.5">Joined</th>
                <th className="px-5 py-3.5">Current Role</th>
                <th className="px-5 py-3.5 text-right">Change Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB] dark:divide-[#27272A] text-xs">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-[#F9FAFB] dark:hover:bg-[#18181B]/60 transition-colors">
                  <td className="px-5 py-4 font-semibold text-[#111827] dark:text-[#F9FAFB] text-sm">{u.name}</td>
                  <td className="px-5 py-4 font-mono text-[#4B5563] dark:text-[#D4D4D8]">{u.email}</td>
                  <td className="px-5 py-4 font-mono text-[#6B7280] dark:text-[#A1A1AA]">{u._count?.websites || 0} sites</td>
                  <td className="px-5 py-4 text-[#6B7280] dark:text-[#A1A1AA]">{formatDate(u.createdAt)}</td>
                  <td className="px-5 py-4">
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                        u.role === "SUPER_ADMIN"
                          ? "bg-[#111827] text-white dark:bg-white dark:text-[#111827]"
                          : u.role === "ADMIN"
                          ? "bg-[#ECFDF5] dark:bg-[#10B981]/10 text-[#059669] dark:text-[#10B981] border border-[#10B981]/30"
                          : "bg-[#F3F4F6] dark:bg-[#18181B] text-[#6B7280] dark:text-[#A1A1AA] border border-[#E5E7EB] dark:border-[#27272A]"
                      }`}
                    >
                      {u.role}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <div className="w-40 ml-auto">
                      <CustomSelect
                        disabled={updatingId === u.id}
                        value={u.role}
                        onChange={(newRole) => handleChangeRole(u.id, newRole)}
                        placeholder=""
                        options={[
                          { value: "USER", label: "USER" },
                          { value: "ADMIN", label: "ADMIN" },
                          { value: "SUPER_ADMIN", label: "SUPER_ADMIN" },
                        ]}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
