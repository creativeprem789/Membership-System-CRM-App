import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import { StatusBadge } from '@/components/StatusBadge';
import Link from 'next/link';

export default async function MemberDetailPage({ params }: { params: { id: string } }) {
  const member = await prisma.user.findUnique({
    where: { id: params.id },
    include: {
      subscriptions: {
        include: { plan: true },
        orderBy: { startDate: 'desc' },
      },
      invoices: {
        orderBy: { dueDate: 'desc' },
        include: { items: true },
      },
    },
  });

  if (!member) notFound();

  const activeSub = member.subscriptions.find((s) => s.status === 'ACTIVE');
  const totalPaid = member.invoices
    .filter((i) => i.status === 'PAID')
    .reduce((sum, i) => sum + i.amount, 0);

  const initials = member.name
    ? member.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    : 'U';

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Back Link */}
      <Link href="/admin/members" className="text-sm text-slate-500 hover:text-slate-700 flex items-center gap-1">
        ← Back to Members
      </Link>

      {/* Profile Header */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 flex items-center gap-5">
        <div className="w-16 h-16 rounded-full bg-indigo-500 flex items-center justify-center text-white text-xl font-bold flex-shrink-0">
          {initials}
        </div>
        <div className="flex-1">
          <h1 className="text-xl font-bold text-slate-900">{member.name}</h1>
          <p className="text-slate-500 text-sm">{member.email}</p>
          <p className="text-xs text-slate-400 mt-1">
            Member since{' '}
            {new Date(member.createdAt).toLocaleDateString('en-IN', {
              day: 'numeric', month: 'long', year: 'numeric',
            })}
          </p>
        </div>
        <div className="flex flex-col items-end gap-2">
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700 border border-indigo-200">
            {member.role}
          </span>
          <p className="text-xs text-slate-500">Total Paid: <span className="font-semibold text-slate-700">₹{totalPaid.toFixed(2)}</span></p>
        </div>
      </div>

      {/* Active Subscription */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="font-semibold text-slate-800">Subscription</h2>
          <Link
            href={`/admin/invoices/create?userId=${member.id}`}
            className="text-xs font-medium px-3 py-1.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
          >
            + Create Invoice
          </Link>
        </div>

        {activeSub ? (
          <div className="px-6 py-5 grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Plan</p>
              <p className="mt-1 font-semibold text-slate-800">{activeSub.plan.name}</p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Price</p>
              <p className="mt-1 font-semibold text-slate-800">₹{activeSub.plan.price}/{activeSub.plan.billingInterval}</p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Status</p>
              <div className="mt-1"><StatusBadge status={activeSub.status} /></div>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Renewal</p>
              <p className="mt-1 font-semibold text-slate-800">
                {new Date(activeSub.renewalDate).toLocaleDateString('en-IN', {
                  day: 'numeric', month: 'short', year: 'numeric',
                })}
              </p>
            </div>
          </div>
        ) : (
          <div className="px-6 py-8 text-center text-slate-400 text-sm">No active subscription.</div>
        )}
      </div>

      {/* Invoices */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100">
          <h2 className="font-semibold text-slate-800">Invoices ({member.invoices.length})</h2>
        </div>

        {member.invoices.length > 0 ? (
          <div className="divide-y divide-slate-100">
            {member.invoices.map((invoice) => (
              <div key={invoice.id} className="px-6 py-3 flex items-center justify-between hover:bg-slate-50 transition-colors">
                <div>
                  <p className="text-sm font-medium text-slate-700">INV-{invoice.id.slice(-8).toUpperCase()}</p>
                  <p className="text-xs text-slate-400">
                    Due: {new Date(invoice.dueDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-sm font-semibold text-slate-800">₹{invoice.amount.toFixed(2)}</span>
                  <StatusBadge status={invoice.status} />
                  <Link href={`/admin/invoices/${invoice.id}`} className="text-xs text-indigo-600 hover:underline">
                    View
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="px-6 py-8 text-center text-slate-400 text-sm">No invoices yet.</div>
        )}
      </div>
    </div>
  );
}
