'use client';
import { useFormStatus } from 'react-dom';
import { useState } from 'react';

export function Submit({ children = 'Save changes', className = '', pendingText = 'Saving…' }: { children?: React.ReactNode; className?: string; pendingText?: string }) {
  const { pending } = useFormStatus();
  return <button disabled={pending} className={className || 'inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#2b3a63] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1d2847] disabled:opacity-50'}>{pending ? pendingText : children}</button>;
}

/** A submit button that asks for confirmation first (for deletes and other destructive actions). */
export function ConfirmSubmit({ children, message, className = '', formAction }: { children: React.ReactNode; message: string; className?: string; formAction?: (fd: FormData) => void | Promise<void> }) {
  const { pending } = useFormStatus();
  return (
    <button disabled={pending} formAction={formAction} formNoValidate={!!formAction} onClick={(e) => { if (!confirm(message)) e.preventDefault(); }}
      className={className || 'inline-flex items-center justify-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50'}>
      {pending ? 'Working…' : children}
    </button>
  );
}

/** Auto-submits its form when a select/checkbox inside changes (quick inline edits). */
export function AutoSubmit({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <div className={className} onChange={(e) => (e.target as HTMLElement).closest('form')?.requestSubmit()}>{children}</div>;
}

/** Repeating text rows (e.g. inclusions, documents). Submits as newline-separated text in a hidden field. */
export function ListEditor({ name, initial, placeholder = 'Add an item' }: { name: string; initial: string[]; placeholder?: string }) {
  const [items, setItems] = useState(initial.length ? initial : ['']);
  return (
    <div className="space-y-2">
      <input type="hidden" name={name} value={items.filter((x) => x.trim()).join('\n')} />
      {items.map((it, i) => (
        <div key={i} className="flex gap-2">
          <input value={it} placeholder={placeholder} onChange={(e) => setItems(items.map((x, j) => (j === i ? e.target.value : x)))}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500" />
          <button type="button" onClick={() => setItems(items.filter((_, j) => j !== i))} className="rounded-lg border border-slate-200 px-2.5 text-slate-400 hover:text-red-600" aria-label="Remove">×</button>
        </div>
      ))}
      <button type="button" onClick={() => setItems([...items, ''])} className="text-xs font-semibold text-blue-700">+ Add</button>
    </div>
  );
}
