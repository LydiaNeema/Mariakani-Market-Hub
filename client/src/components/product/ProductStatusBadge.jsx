const STYLES = {
  DRAFT: ["Draft", "bg-gray-100 text-gray-700 ring-gray-300"],
  PUBLISHED: ["Published", "bg-green-50 text-green-800 ring-green-200"],
  ARCHIVED: ["Hidden", "bg-amber-50 text-amber-800 ring-amber-200"],
};

export default function ProductStatusBadge({ status }) {
  const [label, style] = STYLES[status] ?? [status, ""];
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${style}`}>
      {label}
    </span>
  );
}
