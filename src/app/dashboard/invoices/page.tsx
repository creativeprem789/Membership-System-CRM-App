import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { redirect } from 'next/navigation';
import { StatusBadge } from '@/components/StatusBadge';

export default async function InvoicesPage() {
  const session = await auth();
  if (!session?.user?.id) redirect('/login');

  const invoices = await prisma.invoice.findMany({
    where: { userId: session.user.id },
    include: { items: true },
    orderBy: { dueDate: 'desc' },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Invoices</h1>
        <p className="text-slate-500 mt-1">View all your invoices and payment history.</p>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {invoices.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <svg className="mx-auto h-12 w-12 text-slate-300" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <p className="mt-3 text-slate-400 text-sm">No invoices found.</p>
          </div>
        ) : (
          <>
            {/* Table Header */}
            <div className="hidden sm:grid grid-cols-5 px-6 py-3 bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <span className="col-span-2">Invoice</span>
              <span>Due Date</span>
              <span>Amount</span>
              <span>Status</span>
            </div>

            <div className="divide-y divide-slate-100">
              {invoices.map((invoice) => (
                <div
                  key={invoice.id}
                  className="grid grid-cols-1 sm:grid-cols-5 px-6 py-4 hover:bg-slate-50 transition-colors gap-2 sm:gap-0 items-center"
                >
                  <div className="col-span-2">
                    <p className="text-sm font-semibold text-slate-800">
                      INV-{invoice.id.slice(-8).toUpperCase()}
                    </p>
                    <p className="text-xs text-slate-400">
                      {invoice.items.length} item{invoice.items.length !== 1 ? 's' : ''}
                    </p>
                  </div>
                  <div className="text-sm text-slate-600">
                    {new Date(invoice.dueDate).toLocaleDateString('en-IN', {
                      day: 'numeric', month: 'short', year: 'numeric',
                    })}
                  </div>
                  <div className="text-sm font-semibold text-slate-800">
                    ₹{invoice.amount.toFixed(2)}
                  </div>
                  <div>
                    <StatusBadge status={invoice.status} />
                  </div>
                </div>
              ))}
            </div>

            {/* Footer Summary */}
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex justify-end">
              <div className="text-sm text-slate-600">
                <span className="font-medium">{invoices.length}</span> invoice{invoices.length !== 1 ? 's' : ''} total
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
