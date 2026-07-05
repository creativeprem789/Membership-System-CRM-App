import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { redirect } from 'next/navigation';
import { StatusBadge } from '@/components/StatusBadge';

export default async function MembershipPage() {
  const session = await auth();
  if (!session?.user?.id) redirect('/login');

  const subscriptions = await prisma.subscription.findMany({
    where: { userId: session.user.id },
    include: { plan: true },
    orderBy: { startDate: 'desc' },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Membership</h1>
        <p className="text-slate-500 mt-1">Manage your subscription and plan details.</p>
      </div>

      {subscriptions.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-12 text-center">
          <p className="text-slate-400">You have no active subscriptions.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {subscriptions.map((sub) => (
            <div key={sub.id} className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
              {/* Header */}
              <div className="bg-gradient-to-r from-indigo-600 to-indigo-500 px-6 py-5">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-indigo-200 text-xs font-semibold uppercase tracking-wider">Plan</p>
                    <h2 className="text-white text-2xl font-bold mt-1">{sub.plan.name}</h2>
                    {sub.plan.description && (
                      <p className="text-indigo-200 text-sm mt-1">{sub.plan.description}</p>
                    )}
                  </div>
                  <div className="mt-1">
                    <StatusBadge status={sub.status} />
                  </div>
                </div>
              </div>

              {/* Details */}
              <div className="px-6 py-5 grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Price</p>
                  <p className="mt-1 text-lg font-bold text-slate-800">
                    ₹{sub.plan.price.toFixed(2)}
                    <span className="text-sm font-normal text-slate-400">/{sub.plan.billingInterval}</span>
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Start Date</p>
                  <p className="mt-1 text-base font-medium text-slate-700">
                    {new Date(sub.startDate).toLocaleDateString('en-IN', {
                      day: 'numeric', month: 'long', year: 'numeric',
                    })}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    {sub.status === 'ACTIVE' ? 'Renewal Date' : 'Ended On'}
                  </p>
                  <p className="mt-1 text-base font-medium text-slate-700">
                    {new Date(sub.renewalDate).toLocaleDateString('en-IN', {
                      day: 'numeric', month: 'long', year: 'numeric',
                    })}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
