const statusConfig: Record<string, { label: string; className: string }> = {
  owned: { label: "Owned", className: "bg-emerald-100 text-emerald-700" },
  wishlist: { label: "Wishlist", className: "bg-amber-100 text-amber-700" },
  currently_using: { label: "In Progress", className: "bg-blue-100 text-blue-700" },
  completed: { label: "Completed", className: "bg-purple-100 text-purple-700" },
};

interface StatusBadgeProps {
  status: string;
  size?: "sm" | "md";
}

export function StatusBadge({ status, size = "md" }: StatusBadgeProps) {
  const config = statusConfig[status] || { label: status, className: "bg-gray-100 text-gray-700" };

  return (
    <span
      className={`badge ${config.className} ${
        size === "sm" ? "text-[10px] px-1.5 py-0" : ""
      }`}
    >
      {config.label}
    </span>
  );
}
