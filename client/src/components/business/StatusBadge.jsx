const STYLES = {
  PENDING: "bg-amber-50 text-amber-800 ring-amber-200",
  APPROVED: "bg-green-50 text-green-800 ring-green-200",
  REJECTED: "bg-red-50 text-red-700 ring-red-200",
  SUSPENDED: "bg-gray-100 text-gray-700 ring-gray-300",
};

const LABELS = {
  PENDING: "Pending review",
  APPROVED: "Live",
  REJECTED: "Not approved",
  SUSPENDED: "Suspended",
};

export default function StatusBadge({ status }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${STYLES[status]}`}>
      {LABELS[status] ?? status}
    </span>
  );
}