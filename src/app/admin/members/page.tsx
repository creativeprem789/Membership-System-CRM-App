import { prisma } from '@/lib/prisma';
import { StatusBadge } from '@/components/StatusBadge';
import Link from 'next/link';

export default async function AdminMembersPage() {
  const members = await prisma.user.findMany({
    where: { role: 'MEMBER' },
    include: {
      subscriptions: {
        include: { plan: true },
        orderBy: { startDate: 'desc' },
        take: 1,
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Members</h1>
          <p className="text-slate-500 mt-1">{members.length} total member{members.length !== 1 ? 's' : ''}</p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {/* Table Header */}
        <div className="hidden sm:grid grid-cols-12 px-6 py-3 bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
          <span className="col-span-4">Member</span>
          <span className="col-span-3">Plan</span>
          <span className="col-span-2">Status</span>
          <span className="col-span-2">Joined</span>
          <span className="col-span-1"></span>
        </div>

        <div className="divide-y divide-slate-100">
          {members.map((member) => {
            const sub = member.subscriptions[0];
            return (
              <div
                key={member.id}
                className="grid grid-cols-1 sm:grid-cols-12 px-6 py-4 hover:bg-slate-50 transition-colors gap-2 sm:gap-0 items-center"
              >
                {/* Member Info */}
                <div className="sm:col-span-4 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 text-sm font-bold flex-shrink-0">
                    {member.name?.charAt(0).toUpperCase() ?? 'U'}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-800">{member.name}</p>
                    <p className="text-xs text-slate-400">{member.email}</p>
                  </div>
                </div>

                {/* Plan */}
                <div className="sm:col-span-3 text-sm text-slate-600">
                  {sub ? (
                    <div>
                      <p className="font-medium">{sub.plan.name}</p>
                      <p className="text-xs text-slate-400">₹{sub.plan.price}/{sub.plan.billingInterval}</p>
                    </div>
                  ) : (
                    <span className="text-slate-400 text-xs">No plan</span>
                  )}
                </div>

                {/* Status */}
                <div className="sm:col-span-2">
                  <StatusBadge status={sub?.status ?? 'EXPIRED'} />
                </div>

                {/* Joined */}
                <div className="sm:col-span-2 text-xs text-slate-500">
                  {new Date(member.createdAt).toLocaleDateString('en-IN', {
                    day: 'numeric', month: 'short', year: 'numeric',
                  })}
                </div>

                {/* Action */}
                <div className="sm:col-span-1 flex justify-end">
                  <Link
                    href={`/admin/members/${member.id}`}
                    className="text-xs font-medium text-indigo-600 hover:text-indigo-800 hover:underline"
                  >
                    View →
                  </Link>
                </div>
              </div>
            );
          })}

          {members.length === 0 && (
            <div className="px-6 py-16 text-center text-slate-400 text-sm">No members found.</div>
          )}
        </div>
      </div>
    </div>
  );
}
