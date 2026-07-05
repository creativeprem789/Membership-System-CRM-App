import { prisma } from '@/lib/prisma';
import { StatusBadge } from '@/components/StatusBadge';
import Link from 'next/link';

export default async function AdminInvoicesPage() {
  const invoices = await prisma.invoice.findMany({
    include: {
      user: { select: { name: true, email: true } },
      items: true,
    },
    orderBy: { dueDate: 'desc' },
  });

  const summary = {
    total: invoices.length,
    paid: invoices.filter((i) => i.status === 'PAID').length,
    sent: invoices.filter((i) => i.status === 'SENT').length,
    draft: invoices.filter((i) => i.status === 'DRAFT').length,
    totalAmount: invoices.filter((i) => i.status === 'PAID').reduce((s, i) => s + i.amount, 0),
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Invoices</h1>
          <p className="text-slate-500 mt-1">Manage all member invoices.</p>
        </div>
        <Link
          href="/admin/invoices/create"
          className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition shadow-sm"
        >
          + New Invoice
        </Link>
      </div>

      {/* Summary chips */}
      <div className="flex flex-wrap gap-3">
        {[
          { label: `${summary.total} Total`, color: 'bg-slate-100 text-slate-700' },
          { label: `${summary.paid} Paid`, color: 'bg-emerald-100 text-emerald-700' },
          { label: `${summary.sent} Sent`, color: 'bg-blue-100 text-blue-700' },
          { label: `${summary.draft} Draft`, color: 'bg-yellow-100 text-yellow-700' },
          { label: `₹${summary.totalAmount.toFixed(2)} Collected`, color: 'bg-indigo-100 text-indigo-700' },
        ].map((chip) => (
          <span key={chip.label} className={`px-3 py-1 rounded-full text-xs font-semibold ${chip.color}`}>
            {chip.label}
          </span>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {/* Table Header */}
        <div className="hidden sm:grid grid-cols-12 px-6 py-3 bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
          <span className="col-span-2">Invoice</span>
          <span className="col-span-3">Member</span>
          <span className="col-span-2">Amount</span>
          <span className="col-span-2">Due Date</span>
          <span className="col-span-2">Status</span>
          <span className="col-span-1"></span>
        </div>

        <div className="divide-y divide-slate-100">
          {invoices.map((invoice) => (
            <div
              key={invoice.id}
              className="grid grid-cols-1 sm:grid-cols-12 px-6 py-4 hover:bg-slate-50 transition-colors gap-2 sm:gap-0 items-center"
            >
              <div className="sm:col-span-2">
                <p className="text-sm font-mono font-semibold text-slate-700">INV-{invoice.id.slice(-6).toUpperCase()}</p>
                <p className="text-xs text-slate-400">{invoice.items.length} item(s)</p>
              </div>
              <div className="sm:col-span-3">
                <p className="text-sm font-medium text-slate-800">{invoice.user.name}</p>
                <p className="text-xs text-slate-400">{invoice.user.email}</p>
              </div>
              <div className="sm:col-span-2 text-sm font-semibold text-slate-800">
                ₹{invoice.amount.toFixed(2)}
              </div>
              <div className="sm:col-span-2 text-xs text-slate-500">
                {new Date(invoice.dueDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
              </div>
              <div className="sm:col-span-2">
                <StatusBadge status={invoice.status} />
              </div>
              <div className="sm:col-span-1 flex justify-end">
                <Link href={`/admin/invoices/${invoice.id}`} className="text-xs text-indigo-600 hover:underline font-medium">
                  Manage
                </Link>
              </div>
            </div>
          ))}
          {invoices.length === 0 && (
            <div className="px-6 py-16 text-center text-slate-400 text-sm">No invoices found.</div>
          )}
        </div>
      </div>
    </div>
  );
}
