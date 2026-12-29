const STYLES = {
  DRAFT: ["Draft", "bg-gray-100 text-gray-700 ring-gray-300"],
  PUBLISHED: ["Published", "bg-green-50 text-green-800 ring-green-200"],
  CANCELLED: ["Cancelled", "bg-red-50 text-red-700 ring-red-200"],
  COMPLETED: ["Completed", "bg-blue-50 text-blue-800 ring-blue-200"],
};

export default function EventStatusBadge({ status }) {
  const [label, style] = STYLES[status] ?? [status, ""];
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${style}`}>
      {label}
    </span>
  );
}
