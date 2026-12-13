"use client";

import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";

export default function DeleteAuthorButton({
  id,
  name,
}: {
  id: string;
  name: string;
}) {
  const router = useRouter();

  const handleDelete = async () => {
    if (!confirm(`Delete author "${name}"? It will also be removed from the sitemap.`)) {
      return;
    }
    const res = await fetch(`/api/cms/authors/${id}`, { method: "DELETE" });
    if (res.ok) {
      router.refresh();
    } else {
      alert("Failed to delete author");
    }
  };

  return (
    <button
      type="button"
      onClick={handleDelete}
      className="p-2 rounded-full text-[#6B7280] hover:text-[#EF4444] hover:bg-[#FEF2F2] dark:hover:bg-[#EF4444]/10 transition-colors cursor-pointer"
      title="Delete author"
    >
      <Trash2 className="h-4 w-4" />
    </button>
  );
}
