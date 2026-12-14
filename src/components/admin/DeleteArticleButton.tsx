"use client";

import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";

export default function DeleteArticleButton({
  id,
  title,
  apiBase = "/api/cms/articles",
  itemLabel = "article",
}: {
  id: string;
  title: string;
  apiBase?: string;
  itemLabel?: string;
}) {
  const router = useRouter();

  const handleDelete = async () => {
    if (!confirm(`Delete "${title}" permanently?`)) return;
    const res = await fetch(`${apiBase}/${id}`, { method: "DELETE" });
    if (res.ok) {
      router.refresh();
    } else {
      alert(`Failed to delete ${itemLabel}`);
    }
  };

  return (
    <button
      type="button"
      onClick={handleDelete}
      className="p-2 rounded-full text-[#6B7280] hover:text-[#EF4444] hover:bg-[#FEF2F2] dark:hover:bg-[#EF4444]/10 transition-colors cursor-pointer"
      title={`Delete ${itemLabel}`}
    >
      <Trash2 className="h-4 w-4" />
    </button>
  );
}
