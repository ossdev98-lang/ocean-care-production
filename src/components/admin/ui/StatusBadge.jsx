export function StatusBadge({ status, size = 'sm' }) {
  const normalizedStatus = typeof status === 'boolean'
    ? (status ? 'active' : 'inactive')
    : String(status || 'unknown').toUpperCase() === 'TRUE'
      ? 'active'
      : String(status || 'unknown').toUpperCase() === 'FALSE'
        ? 'inactive'
        : status ? String(status) : 'UNKNOWN';
  const variants = {
    NEW: { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-100' },
    IN_PROGRESS: { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-100' },
    REPLIED: { bg: 'bg-green-50', text: 'text-green-700', border: 'border-green-100' },
    CLOSED: { bg: 'bg-gray-50', text: 'text-gray-700', border: 'border-gray-100' },
    published: { bg: 'bg-green-50', text: 'text-green-700', border: 'border-green-100' },
    draft: { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-100' },
    archived: { bg: 'bg-gray-50', text: 'text-gray-700', border: 'border-gray-100' },
    active: { bg: 'bg-green-50', text: 'text-green-700', border: 'border-green-100' },
    inactive: { bg: 'bg-gray-50', text: 'text-gray-700', border: 'border-gray-100' },
    UNKNOWN: { bg: 'bg-gray-50', text: 'text-gray-700', border: 'border-gray-100' },
  };
  const v = variants[normalizedStatus] || variants.draft;
  const label = normalizedStatus.replace('_', ' ');

  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 border text-xs font-medium border-transparent ${v.bg} ${v.text} ${v.border}`}>
      {label.charAt(0).toUpperCase() + label.slice(1)}
    </span>
  );
}
