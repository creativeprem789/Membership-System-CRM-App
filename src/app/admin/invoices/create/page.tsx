import { prisma } from '@/lib/prisma';
import CreateInvoiceForm from './CreateInvoiceForm';

export default async function CreateInvoicePage({
  searchParams,
}: {
  searchParams: { userId?: string };
}) {
  const members = await prisma.user.findMany({
    where: { role: 'MEMBER' },
    select: { id: true, name: true, email: true },
    orderBy: { name: 'asc' },
  });

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Create Invoice</h1>
        <p className="text-slate-500 mt-1">Issue a new invoice to a member.</p>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
        <CreateInvoiceForm members={members} preselectedUserId={searchParams.userId} />
      </div>
    </div>
  );
}
