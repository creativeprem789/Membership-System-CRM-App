import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import { StatusBadge } from '@/components/StatusBadge';
import Link from 'next/link';
import { updateInvoiceStatus } from '../actions';

export default async function InvoiceDetailPage({ params }: { params: { id: string } }) {
  const invoice = await prisma.invoice.findUnique({
    where: { id: params.id },
    include: {
      user: { select: { id: true, name: true, email: true } },
      items: true,
      payments: true,
      issuer: { select: { name: true } },
    },
  });

  if (!invoice) notFound();

  const canMarkSent = invoice.status === 'DRAFT';
  const canMarkPaid = invoice.status === 'SENT';
  const canVoid = invoice.status !== 'PAID' && invoice.status !== 'VOID';

  return (
    <div className="space-y-6 max-w-3xl">
      <Link href="/admin/invoices" className="text-sm text-slate-500 hover:text-slate-700 flex items-center gap-1">
        ← Back to Invoices
      </Link>

      {/* Invoice Header */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="bg-gradient-to-r from-slate-800 to-slate-700 px-6 py-5 flex items-start justify-between">
          <div>
            <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Invoice</p>
            <h1 className="text-white text-2xl font-bold mt-1">INV-{invoice.id.slice(-8).toUpperCase()}</h1>
          </div>
          <StatusBadge status={invoice.status} />
        </div>

        <div className="px-6 py-5 grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Bill To</p>
            <p className="mt-1 font-semibold text-slate-800">{invoice.user.name}</p>
            <p className="text-sm text-slate-500">{invoice.user.email}</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Due Date</p>
            <p className="mt-1 font-semibold text-slate-800">
              {new Date(invoice.dueDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Issued By</p>
            <p className="mt-1 font-semibold text-slate-800">{invoice.issuer?.name ?? 'System'}</p>
          </div>
        </div>
      </div>

      {/* Line Items */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100">
          <h2 className="font-semibold text-slate-800">Line Items</h2>
        </div>
        <div className="divide-y divide-slate-100">
          {invoice.items.map((item) => (
            <div key={item.id} className="px-6 py-4 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-800">{item.description}</p>
                <p className="text-xs text-slate-400">
                  {item.quantity} × ₹{item.unitPrice.toFixed(2)}
                </p>
              </div>
              <p className="text-sm font-semibold text-slate-800">
                ₹{(item.quantity * item.unitPrice).toFixed(2)}
              </p>
            </div>
          ))}
        </div>
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex justify-between items-center">
          <span className="font-semibold text-slate-700">Total</span>
          <span className="text-xl font-bold text-slate-900">₹{invoice.amount.toFixed(2)}</span>
        </div>
      </div>

      {/* Actions */}
      {(canMarkSent || canMarkPaid || canVoid) && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
          <h2 className="font-semibold text-slate-800 mb-4">Update Status</h2>
          <div className="flex flex-wrap gap-3">
            {canMarkSent && (
              <form action={async () => {
                'use server';
                await updateInvoiceStatus(invoice.id, 'SENT');
              }}>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition">
                  Mark as Sent
                </button>
              </form>
            )}
            {canMarkPaid && (
              <form action={async () => {
                'use server';
                await updateInvoiceStatus(invoice.id, 'PAID');
              }}>
                <button type="submit" className="px-4 py-2 bg-emerald-600 text-white text-sm font-medium rounded-lg hover:bg-emerald-700 transition">
                  Mark as Paid
                </button>
              </form>
            )}
            {canVoid && (
              <form action={async () => {
                'use server';
                await updateInvoiceStatus(invoice.id, 'VOID');
              }}>
                <button type="submit" className="px-4 py-2 bg-slate-200 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-300 transition">
                  Void Invoice
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
