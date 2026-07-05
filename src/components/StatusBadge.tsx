type StatusBadgeProps = {
  status: string;
};

const statusStyles: Record<string, string> = {
  ACTIVE: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  CANCELLED: 'bg-red-100 text-red-700 border-red-200',
  EXPIRED: 'bg-gray-100 text-gray-600 border-gray-200',
  PAID: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  DRAFT: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  SENT: 'bg-blue-100 text-blue-700 border-blue-200',
  VOID: 'bg-gray-100 text-gray-500 border-gray-200',
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const style = statusStyles[status] ?? 'bg-gray-100 text-gray-600 border-gray-200';
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${style}`}>
      {status.charAt(0) + status.slice(1).toLowerCase()}
    </span>
  );
}
