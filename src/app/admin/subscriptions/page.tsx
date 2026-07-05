import { prisma } from '@/lib/prisma';
import { StatusBadge } from '@/components/StatusBadge';

export default async function AdminSubscriptionsPage() {
  const subscriptions = await prisma.subscription.findMany({
    include: {
      user: { select: { name: true, email: true } },
      plan: true,
    },
    orderBy: { startDate: 'desc' },
  });

  const activeCount = subscriptions.filter((s) => s.status === 'ACTIVE').length;
  const cancelledCount = subscriptions.filter((s) => s.status === 'CANCELLED').length;
  const expiredCount = subscriptions.filter((s) => s.status === 'EXPIRED').length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Subscriptions</h1>
        <p className="text-slate-500 mt-1">All member subscriptions across the platform.</p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Active', count: activeCount, color: 'text-emerald-600 bg-emerald-50 border-emerald-200' },
          { label: 'Cancelled', count: cancelledCount, color: 'text-red-600 bg-red-50 border-red-200' },
          { label: 'Expired', count: expiredCount, color: 'text-slate-600 bg-slate-50 border-slate-200' },
        ].map((stat) => (
          <div key={stat.label} className={`rounded-xl border p-4 text-center ${stat.color}`}>
            <p className="text-2xl font-bold">{stat.count}</p>
            <p className="text-xs font-semibold uppercase tracking-wider mt-1">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {/* Header */}
        <div className="hidden sm:grid grid-cols-12 px-6 py-3 bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
          <span className="col-span-3">Member</span>
          <span className="col-span-3">Plan</span>
          <span className="col-span-2">Status</span>
          <span className="col-span-2">Start Date</span>
          <span className="col-span-2">Renewal</span>
        </div>

        <div className="divide-y divide-slate-100">
          {subscriptions.map((sub) => (
            <div
              key={sub.id}
              className="grid grid-cols-1 sm:grid-cols-12 px-6 py-4 hover:bg-slate-50 transition-colors gap-2 sm:gap-0 items-center"
            >
              <div className="sm:col-span-3">
                <p className="text-sm font-medium text-slate-800">{sub.user.name}</p>
                <p className="text-xs text-slate-400">{sub.user.email}</p>
              </div>
              <div className="sm:col-span-3">
                <p className="text-sm font-medium text-slate-700">{sub.plan.name}</p>
                <p className="text-xs text-slate-400">₹{sub.plan.price}/{sub.plan.billingInterval}</p>
              </div>
              <div className="sm:col-span-2">
                <StatusBadge status={sub.status} />
              </div>
              <div className="sm:col-span-2 text-xs text-slate-500">
                {new Date(sub.startDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
              </div>
              <div className="sm:col-span-2 text-xs text-slate-500">
                {new Date(sub.renewalDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
              </div>
            </div>
          ))}
          {subscriptions.length === 0 && (
            <div className="px-6 py-16 text-center text-slate-400 text-sm">No subscriptions found.</div>
          )}
        </div>
      </div>
    </div>
  );
}
