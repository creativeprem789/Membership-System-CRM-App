import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { redirect } from 'next/navigation';
import { StatusBadge } from '@/components/StatusBadge';
import Link from 'next/link';

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.id) redirect('/login');

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: {
      subscriptions: {
        include: { plan: true },
        orderBy: { startDate: 'desc' },
        take: 1,
      },
      invoices: {
        orderBy: { dueDate: 'desc' },
        take: 5,
      },
    },
  });

  const activeSubscription = user?.subscriptions[0];
  const totalInvoices = await prisma.invoice.count({ where: { userId: session.user.id } });
  const unpaidAmount = await prisma.invoice.aggregate({
    where: { userId: session.user.id, status: { in: ['SENT', 'DRAFT'] } },
    _sum: { amount: true },
  });

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Good day, {session.user.name?.split(' ')[0]} 👋
        </h1>
        <p className="text-slate-500 mt-1">Here's an overview of your membership.</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Active Plan</p>
          <p className="mt-2 text-xl font-bold text-slate-800">
            {activeSubscription ? activeSubscription.plan.name : 'No Plan'}
          </p>
          <div className="mt-2">
            <StatusBadge status={activeSubscription?.status ?? 'EXPIRED'} />
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Renewal Date</p>
          <p className="mt-2 text-xl font-bold text-slate-800">
            {activeSubscription
              ? new Date(activeSubscription.renewalDate).toLocaleDateString('en-IN', {
                  day: 'numeric', month: 'short', year: 'numeric',
                })
              : '—'}
          </p>
          <p className="text-xs text-slate-400 mt-1">Next billing cycle</p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Total Invoices</p>
          <p className="mt-2 text-xl font-bold text-slate-800">{totalInvoices}</p>
          {unpaidAmount._sum.amount ? (
            <p className="text-xs text-amber-600 mt-1">
              ₹{unpaidAmount._sum.amount.toFixed(2)} outstanding
            </p>
          ) : (
            <p className="text-xs text-emerald-600 mt-1">All paid up ✓</p>
          )}
        </div>
      </div>

      {/* Recent Invoices */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="font-semibold text-slate-800">Recent Invoices</h2>
          <Link href="/dashboard/invoices" className="text-sm text-indigo-600 hover:text-indigo-800 font-medium">
            View all →
          </Link>
        </div>

        {user?.invoices && user.invoices.length > 0 ? (
          <div className="divide-y divide-slate-100">
            {user.invoices.map((invoice) => (
              <div key={invoice.id} className="px-6 py-3 flex items-center justify-between hover:bg-slate-50 transition-colors">
                <div>
                  <p className="text-sm font-medium text-slate-700">Invoice #{invoice.id.slice(-6).toUpperCase()}</p>
                  <p className="text-xs text-slate-400">
                    Due: {new Date(invoice.dueDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-sm font-semibold text-slate-800">₹{invoice.amount.toFixed(2)}</span>
                  <StatusBadge status={invoice.status} />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="px-6 py-12 text-center">
            <p className="text-slate-400 text-sm">No invoices yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}
