'use client';

import { useActionState, useEffect, useState } from 'react';
import { createInvoice } from '../actions';
import Link from 'next/link';

type Member = { id: string; name: string | null; email: string };

export default function CreateInvoiceForm({
  members,
  preselectedUserId,
}: {
  members: Member[];
  preselectedUserId?: string;
}) {
  const [state, formAction, isPending] = useActionState(createInvoice, null);
  const [quantity, setQuantity] = useState(1);
  const [unitPrice, setUnitPrice] = useState(0);
  const total = quantity * unitPrice;

  return (
    <form action={formAction} className="space-y-6">
      {/* Member Selection */}
      <div>
        <label htmlFor="userId" className="block text-sm font-medium text-slate-700 mb-1">
          Member <span className="text-red-500">*</span>
        </label>
        <select
          id="userId"
          name="userId"
          required
          defaultValue={preselectedUserId ?? ''}
          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
        >
          <option value="" disabled>Select a member...</option>
          {members.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name} ({m.email})
            </option>
          ))}
        </select>
        {state?.errors?.userId && <p className="text-xs text-red-500 mt-1">{state.errors.userId[0]}</p>}
      </div>

      {/* Due Date */}
      <div>
        <label htmlFor="dueDate" className="block text-sm font-medium text-slate-700 mb-1">
          Due Date <span className="text-red-500">*</span>
        </label>
        <input
          id="dueDate"
          name="dueDate"
          type="date"
          required
          defaultValue={new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]}
          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
        />
        {state?.errors?.dueDate && <p className="text-xs text-red-500 mt-1">{state.errors.dueDate[0]}</p>}
      </div>

      {/* Line Item */}
      <div className="border border-slate-200 rounded-xl p-4 space-y-4 bg-slate-50">
        <p className="text-sm font-semibold text-slate-700">Line Item</p>
        <div>
          <label htmlFor="description" className="block text-sm font-medium text-slate-700 mb-1">
            Description <span className="text-red-500">*</span>
          </label>
          <input
            id="description"
            name="description"
            type="text"
            required
            placeholder="e.g. Monthly Membership - July 2026"
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition bg-white"
          />
          {state?.errors?.description && <p className="text-xs text-red-500 mt-1">{state.errors.description[0]}</p>}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="quantity" className="block text-sm font-medium text-slate-700 mb-1">Quantity</label>
            <input
              id="quantity"
              name="quantity"
              type="number"
              min={1}
              defaultValue={1}
              onChange={(e) => setQuantity(Number(e.target.value))}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition bg-white"
            />
          </div>
          <div>
            <label htmlFor="unitPrice" className="block text-sm font-medium text-slate-700 mb-1">Unit Price (₹)</label>
            <input
              id="unitPrice"
              name="unitPrice"
              type="number"
              min={0}
              step="0.01"
              defaultValue={0}
              onChange={(e) => setUnitPrice(Number(e.target.value))}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition bg-white"
            />
          </div>
        </div>

        <div className="flex justify-between items-center pt-2 border-t border-slate-200">
          <span className="text-sm text-slate-500">Subtotal</span>
          <span className="text-base font-bold text-slate-800">₹{total.toFixed(2)}</span>
        </div>
      </div>

      {/* Total (hidden input) */}
      <input type="hidden" name="amount" value={total} />

      {state?.message && <p className="text-sm text-red-500">{state.message}</p>}

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={isPending}
          className="px-6 py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition disabled:opacity-50"
        >
          {isPending ? 'Creating...' : 'Create Invoice'}
        </button>
        <Link href="/admin/invoices" className="text-sm text-slate-500 hover:text-slate-700">
          Cancel
        </Link>
      </div>
    </form>
  );
}
