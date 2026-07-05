import { prisma } from '@/lib/prisma';
import { StatusBadge } from '@/components/StatusBadge';
import Link from 'next/link';

async function getStats() {
  const [totalMembers, activeSubscriptions, revenueResult, newThisMonth] = await Promise.all([
    prisma.user.count({ where: { role: 'MEMBER' } }),
    prisma.subscription.count({ where: { status: 'ACTIVE' } }),
    prisma.invoice.aggregate({
      where: { status: 'PAID' },
      _sum: { amount: true },
    }),
    prisma.user.count({
      where: {
        role: 'MEMBER',
        createdAt: { gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1) },
      },
    }),
  ]);

  return {
    totalMembers,
    activeSubscriptions,
    totalRevenue: revenueResult._sum.amount ?? 0,
    newThisMonth,
  };
}

const statCards = [
  {
    label: 'Total Members',
    key: 'totalMembers' as const,
    icon: '👥',
    color: 'border-blue-400',
    bg: 'bg-blue-50',
    text: 'text-blue-700',
  },
  {
    label: 'Active Subscriptions',
    key: 'activeSubscriptions' as const,
    icon: '✅',
    color: 'border-emerald-400',
    bg: 'bg-emerald-50',
    text: 'text-emerald-700',
  },
  {
    label: 'Total Revenue',
    key: 'totalRevenue' as const,
    icon: '💰',
    color: 'border-indigo-400',
    bg: 'bg-indigo-50',
    text: 'text-indigo-700',
    prefix: '₹',
  },
  {
    label: 'New This Month',
    key: 'newThisMonth' as const,
    icon: '🆕',
    color: 'border-amber-400',
    bg: 'bg-amber-50',
    text: 'text-amber-700',
  },
];

export default async function AdminPage() {
  const stats = await getStats();

  const recentMembers = await prisma.user.findMany({
    where: { role: 'MEMBER' },
    include: {
      subscriptions: {
        include: { plan: true },
        orderBy: { startDate: 'desc' },
        take: 1,
      },
    },
    orderBy: { createdAt: 'desc' },
    take: 8,
  });

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Admin Overview</h1>
        <p className="text-slate-500 mt-1">Welcome to the ProMember admin console.</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {statCards.map((card) => (
          <div
            key={card.key}
            className={`bg-white rounded-xl border-l-4 ${card.color} border border-slate-200 p-5 shadow-sm flex items-center gap-4`}
          >
            <div className={`w-12 h-12 rounded-xl ${card.bg} flex items-center justify-center text-2xl flex-shrink-0`}>
              {card.icon}
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{card.label}</p>
              <p className={`text-2xl font-bold mt-0.5 ${card.text}`}>
                {card.prefix ?? ''}
                {typeof stats[card.key] === 'number'
                  ? card.key === 'totalRevenue'
                    ? (stats[card.key] as number).toLocaleString('en-IN', { minimumFractionDigits: 2 })
                    : stats[card.key]
                  : stats[card.key]}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Members */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="font-semibold text-slate-800">Recent Members</h2>
          <Link href="/admin/members" className="text-sm text-indigo-600 hover:text-indigo-800 font-medium">
            View all →
          </Link>
        </div>

        <div className="divide-y divide-slate-100">
          {recentMembers.map((member) => {
            const sub = member.subscriptions[0];
            return (
              <div key={member.id} className="px-6 py-3 flex items-center justify-between hover:bg-slate-50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 text-xs font-bold flex-shrink-0">
                    {member.name?.charAt(0).toUpperCase() ?? 'U'}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-800">{member.name}</p>
                    <p className="text-xs text-slate-400">{member.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-xs text-slate-500 hidden sm:block">
                    {sub?.plan.name ?? 'No plan'}
                  </span>
                  <StatusBadge status={sub?.status ?? 'EXPIRED'} />
                  <Link href={`/admin/members/${member.id}`} className="text-xs text-indigo-600 hover:underline">
                    View
                  </Link>
                </div>
              </div>
            );
          })}
          {recentMembers.length === 0 && (
            <div className="px-6 py-10 text-center text-slate-400 text-sm">No members yet.</div>
          )}
        </div>
      </div>
    </div>
  );
}
