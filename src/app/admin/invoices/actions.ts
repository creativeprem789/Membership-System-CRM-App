'use server';

import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

const CreateInvoiceSchema = z.object({
  userId: z.string().min(1, 'User is required'),
  amount: z.coerce.number().positive('Amount must be positive'),
  dueDate: z.string().min(1, 'Due date is required'),
  description: z.string().min(1, 'Description is required'),
  quantity: z.coerce.number().int().positive('Quantity must be at least 1'),
  unitPrice: z.coerce.number().positive('Unit price must be positive'),
});

export async function createInvoice(prevState: any, formData: FormData) {
  const session = await auth();
  if (!session?.user?.id || session.user.role !== 'ADMIN') {
    return { message: 'Unauthorized.' };
  }

  const validated = CreateInvoiceSchema.safeParse({
    userId: formData.get('userId'),
    amount: formData.get('amount'),
    dueDate: formData.get('dueDate'),
    description: formData.get('description'),
    quantity: formData.get('quantity'),
    unitPrice: formData.get('unitPrice'),
  });

  if (!validated.success) {
    return { errors: validated.error.flatten().fieldErrors };
  }

  const { userId, amount, dueDate, description, quantity, unitPrice } = validated.data;

  try {
    await prisma.invoice.create({
      data: {
        userId,
        amount,
        dueDate: new Date(dueDate),
        issuedById: session.user.id,
        status: 'DRAFT',
        items: {
          create: { description, quantity, unitPrice },
        },
      },
    });
  } catch (err) {
    console.error(err);
    return { message: 'Failed to create invoice.' };
  }

  revalidatePath('/admin/invoices');
  redirect('/admin/invoices');
}

export async function updateInvoiceStatus(invoiceId: string, status: 'SENT' | 'PAID' | 'VOID') {
  const session = await auth();
  if (!session?.user?.id || session.user.role !== 'ADMIN') return;

  await prisma.invoice.update({
    where: { id: invoiceId },
    data: { status },
  });

  revalidatePath(`/admin/invoices/${invoiceId}`);
  revalidatePath('/admin/invoices');
}
