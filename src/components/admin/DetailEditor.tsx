'use client';
import { useState } from 'react';

export type DayIn = { title: string; city: string; text: string; meals: string; stay: string };
const field = 'w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10';

/** Day-by-day itinerary builder. Writes a JSON array into a hidden "itinerary" field. */
export default function DetailEditor({ initial }: { initial: DayIn[] }) {
  const [days, setDays] = useState<DayIn[]>(initial.length ? initial : [{ title: '', city: '', text: '', meals: '', stay: '' }]);
  const set = (i: number, patch: Partial<DayIn>) => setDays(days.map((d, j) => (j === i ? { ...d, ...patch } : d)));
  const move = (i: number, dir: -1 | 1) => { const j = i + dir; if (j < 0 || j >= days.length) return; const n = [...days]; [n[i], n[j]] = [n[j], n[i]]; setDays(n); };
  return (
    <div>
      <input type="hidden" name="itinerary" value={JSON.stringify(days)} />
      <ol className="space-y-3">
        {days.map((d, i) => (
          <li key={i} className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="rounded-full bg-[#2b3a63] px-2.5 py-0.5 text-xs font-bold text-white">Day {i + 1}</span>
              <span className="flex gap-1 text-xs">
                <button type="button" onClick={() => move(i, -1)} className="rounded border border-slate-200 bg-white px-2 py-1 hover:bg-slate-100" aria-label="Move up">↑</button>
                <button type="button" onClick={() => move(i, 1)} className="rounded border border-slate-200 bg-white px-2 py-1 hover:bg-slate-100" aria-label="Move down">↓</button>
                <button type="button" onClick={() => setDays(days.filter((_, j) => j !== i))} className="rounded border border-red-200 bg-white px-2 py-1 text-red-600 hover:bg-red-50">Remove</button>
              </span>
            </div>
            <div className="grid gap-2 md:grid-cols-[2fr_1fr]">
              <input value={d.title} onChange={(e) => set(i, { title: e.target.value })} placeholder="Day title — e.g. Arrive in Srinagar, Shikara ride" className={field} aria-label={`Day ${i + 1} title`} />
              <input value={d.city} onChange={(e) => set(i, { city: e.target.value })} placeholder="City" className={field} aria-label={`Day ${i + 1} city`} />
            </div>
            <textarea value={d.text} onChange={(e) => set(i, { text: e.target.value })} rows={4} placeholder="What happens today. Leave a blank line between paragraphs." className={`${field} mt-2`} aria-label={`Day ${i + 1} description`} />
            <div className="mt-2 grid gap-2 md:grid-cols-2">
              <input value={d.meals} onChange={(e) => set(i, { meals: e.target.value })} placeholder="Meals — e.g. Breakfast and Dinner" className={field} aria-label={`Day ${i + 1} meals`} />
              <input value={d.stay} onChange={(e) => set(i, { stay: e.target.value })} placeholder="Overnight stay — hotel or similar" className={field} aria-label={`Day ${i + 1} stay`} />
            </div>
          </li>
        ))}
      </ol>
      <button type="button" onClick={() => setDays([...days, { title: '', city: days[days.length - 1]?.city || '', text: '', meals: '', stay: '' }])} className="mt-3 rounded-lg border border-dashed border-slate-300 px-4 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-50">+ Add day</button>
    </div>
  );
}

