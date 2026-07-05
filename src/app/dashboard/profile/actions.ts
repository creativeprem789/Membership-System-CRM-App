'use server';

import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import bcrypt from 'bcryptjs';

const ProfileSchema = z.object({
  name: z.string().min(2, { message: 'Name must be at least 2 characters.' }),
});

const PasswordSchema = z
  .object({
    currentPassword: z.string().min(1, { message: 'Current password is required.' }),
    newPassword: z.string().min(6, { message: 'New password must be at least 6 characters.' }),
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords don't match.",
    path: ['confirmPassword'],
  });

export async function updateProfile(prevState: any, formData: FormData) {
  const session = await auth();
  if (!session?.user?.id) return { message: 'Unauthorized.' };

  const validated = ProfileSchema.safeParse({ name: formData.get('name') });
  if (!validated.success) {
    return { errors: validated.error.flatten().fieldErrors };
  }

  try {
    await prisma.user.update({
      where: { id: session.user.id },
      data: { name: validated.data.name },
    });
    revalidatePath('/dashboard/profile');
    return { success: 'Profile updated successfully.' };
  } catch {
    return { message: 'Failed to update profile.' };
  }
}

export async function updatePassword(prevState: any, formData: FormData) {
  const session = await auth();
  if (!session?.user?.id) return { message: 'Unauthorized.' };

  const validated = PasswordSchema.safeParse({
    currentPassword: formData.get('currentPassword'),
    newPassword: formData.get('newPassword'),
    confirmPassword: formData.get('confirmPassword'),
  });
  if (!validated.success) {
    return { errors: validated.error.flatten().fieldErrors };
  }

  try {
    const user = await prisma.user.findUnique({ where: { id: session.user.id } });
    if (!user) return { message: 'User not found.' };

    const match = await bcrypt.compare(validated.data.currentPassword, user.password);
    if (!match) return { message: 'Current password is incorrect.' };

    const hashed = await bcrypt.hash(validated.data.newPassword, 10);
    await prisma.user.update({ where: { id: session.user.id }, data: { password: hashed } });

    return { success: 'Password changed successfully.' };
  } catch {
    return { message: 'Failed to change password.' };
  }
}
