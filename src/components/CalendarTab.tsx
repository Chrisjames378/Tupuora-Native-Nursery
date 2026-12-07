import React, { useState } from 'react';
import { MONTHS } from '../data/defaults';
import { NativeSpecies } from '../types/nursery';
import { Search, Plus } from 'lucide-react';

interface CalendarTabProps {
  species: NativeSpecies[];
  activeMonthIdx: number;
  onSelectMonth: (idx: number) => void;
  onAddSpecies: (sp: Omit<NativeSpecies, 'id'>) => void;
  onQuickStartBatch: (speciesLabel: string, method: string) => void;
}

type FilterMode = 'ALL' | 'SEED_NOW' | 'CUT_NOW' | 'VERGE';

export const CalendarTab: React.FC<CalendarTabProps> = ({
  species,
  activeMonthIdx,
  onSelectMonth,
  onAddSpecies,
  onQuickStartBatch,
}) => {
  const [filterMode, setFilterMode] = useState<FilterMode>('ALL');
  const [search, setSearch] = useState('');

  const [common, setCommon] = useState('');
  const [botanical, setBotanical] = useState('');
  const [notes, setNotes] = useState('');
  const [seedMonths, setSeedMonths] = useState<number[]>([1, 2, 12]);
  const [cutMonths, setCutMonths] = useState<number[]>([9, 10, 11]);
  const [verge, setVerge] = useState(false);

  const mObj = MONTHS[activeMonthIdx] || MONTHS[0];
  const mNum = activeMonthIdx + 1;

  const seedNow = species.filter((s) => s.seedMonths.includes(mNum));
  const cutNow = species.filter((s) => s.cutMonths.includes(mNum));

  const filtered = species.filter((sp) => {
    const q = search.trim().toLowerCase();
    const matchesQ =
      !q ||
      sp.common.toLowerCase().includes(q) ||
      sp.botanical.toLowerCase().includes(q) ||
      sp.notes.toLowerCase().includes(q);
    if (!matchesQ) return false;
    if (filterMode === 'SEED_NOW') return sp.seedMonths.includes(mNum);
    if (filterMode === 'CUT_NOW') return sp.cutMonths.includes(mNum);
    if (filterMode === 'VERGE') return sp.verge;
    return true;
  });

  function toggleMonthNum(list: number[], setter: (v: number[]) => void, num: number) {
    setter(list.includes(num) ? list.filter((x) => x !== num) : [...list, num].sort((a, b) => a - b));
  }

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!common.trim() || !botanical.trim()) return;
    onAddSpecies({
      common: common.trim(),
      botanical: botanical.trim(),
      notes: notes.trim() || 'Eco-sourced NZ native propagation.',
      seedMonths,
      cutMonths,
      verge,
    });
    setCommon('');
    setBotanical('');
    setNotes('');
    setVerge(false);
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-stone-200 p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-stone-100 pb-4">
          <div>
            <p className="text-xs font-medium text-pounamu-700">
              Aotearoa New Zealand Seasonal Cycle · Southern Hemisphere
            </p>
            <h2 className="text-xl font-bold text-stone-900 mt-1">
              Seed Harvesting &amp; Cutting Propagation Calendar
            </h2>
            <p className="text-xs text-stone-500 mt-1">
              Select any month to inspect optimal seed collection, stratification, and cutting windows. Start a propagation batch directly from any row.
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs font-medium text-stone-700">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-xs bar-seed inline-block" /> Seed Harvest
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-xs bar-cut inline-block" /> Cuttings / Clones
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-xs bar-both inline-block" /> Both Active
            </span>
          </div>
        </div>

        {/* 12-Month Segmented Selector */}
        <div className="flex gap-1.5 overflow-x-auto pb-1 no-print">
          {MONTHS.map((m) => (
            <button
              key={m.idx}
              type="button"
              onClick={() => onSelectMonth(m.idx)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                m.idx === activeMonthIdx
                  ? 'bg-pounamu-800 text-white'
                  : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
              }`}
            >
              {m.short}
            </button>
          ))}
        </div>

        {/* Month Spotlight */}
        <div className="rounded-lg bg-pounamu-50/70 border border-pounamu-200 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-pounamu-950">
              {mObj.name} Propagation Window
            </h3>
            <span className="text-xs font-mono tabular-nums font-semibold text-pounamu-800">
              {seedNow.length} Seed Species · {cutNow.length} Cutting Species
            </span>
          </div>
          <p className="text-xs text-stone-700 leading-relaxed">{mObj.tip}</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1 border-t border-pounamu-200/70 text-xs">
            <div>
              <div className="font-semibold text-pounamu-900 mb-1">
                Seed Collection Active ({seedNow.length})
              </div>
              <div className="text-stone-700">
                {seedNow.map((s) => s.common).join(', ') ||
                  'Quiet seed window — focus on stratification and pot-up.'}
              </div>
            </div>
            <div>
              <div className="font-semibold text-kowhai-700 mb-1">
                Cuttings / Clones Active ({cutNow.length})
              </div>
              <div className="text-stone-700">
                {cutNow.map((s) => s.common).join(', ') ||
                  'Quiet cutting window — harden off and space trays.'}
              </div>
            </div>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 no-print">
          <div className="flex flex-wrap gap-1.5 bg-stone-100 p-1 rounded-lg">
            {(
              [
                ['ALL', 'All Natives'],
                ['SEED_NOW', 'Seed This Month'],
                ['CUT_NOW', 'Cuttings This Month'],
                ['VERGE', 'Verge Safe'],
              ] as [FilterMode, string][]
            ).map(([mode, label]) => (
              <button
                key={mode}
                type="button"
                onClick={() => setFilterMode(mode)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  filterMode === mode
                    ? 'bg-white text-stone-900 shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search Māori, common or botanical name..."
              className="w-full rounded-lg border border-stone-300 pl-8 pr-3 py-2 text-xs focus:ring-2 focus:ring-pounamu-600 focus:outline-none"
            />
          </div>
        </div>

        {/* 12-Month Matrix Table */}
        <div className="overflow-x-auto border border-stone-200 rounded-lg">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-stone-200 bg-stone-50 text-[11px] font-semibold text-stone-600">
                <th className="py-2.5 px-3">Native Species</th>
                <th className="py-2.5 px-2">Propagation Notes</th>
                {MONTHS.map((m) => (
                  <th
                    key={m.idx}
                    className={`py-2.5 px-1 text-center font-mono ${
                      m.idx === activeMonthIdx ? 'text-pounamu-800 font-bold bg-pounamu-50/70' : ''
                    }`}
                  >
                    {m.short.slice(0, 1)}
                  </th>
                ))}
                <th className="py-2.5 px-3 text-right no-print">Batch</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 text-xs">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={15} className="py-8 text-center text-stone-500">
                    No native species match your current filter.
                  </td>
                </tr>
              ) : (
                filtered.map((sp) => (
                  <tr key={sp.id} className="hover:bg-stone-50/70">
                    <td className="py-2.5 px-3">
                      <div className="font-semibold text-stone-900">
                        {sp.common}
                        {sp.verge && (
                          <span className="ml-2 text-[11px] font-normal text-pounamu-700">
                            · Verge Safe
                          </span>
                        )}
                      </div>
                      <div className="italic text-[11px] text-stone-500">{sp.botanical}</div>
                    </td>
                    <td className="py-2.5 px-2 text-[11px] text-stone-600 max-w-xs">{sp.notes}</td>
                    {MONTHS.map((m) => {
                      const num = m.idx + 1;
                      const hasS = sp.seedMonths.includes(num);
                      const hasC = sp.cutMonths.includes(num);
                      let cls = 'bg-stone-100 text-stone-400';
                      let lbl = '·';
                      if (hasS && hasC) {
                        cls = 'bar-both text-white font-bold';
                        lbl = 'S/C';
                      } else if (hasS) {
                        cls = 'bar-seed text-white font-bold';
                        lbl = 'S';
                      } else if (hasC) {
                        cls = 'bar-cut text-white font-bold';
                        lbl = 'C';
                      }
                      return (
                        <td
                          key={m.idx}
                          className={`py-2 px-1 text-center ${
                            m.idx === activeMonthIdx ? 'bg-pounamu-50/40' : ''
                          }`}
                        >
                          <span
                            className={`inline-flex items-center justify-center w-6 h-6 rounded text-[10px] font-mono tabular-nums ${cls}`}
                            title={`${sp.common} — ${m.name}`}
                          >
                            {lbl}
                          </span>
                        </td>
                      );
                    })}
                    <td className="py-2.5 px-3 text-right no-print">
                      <button
                        type="button"
                        onClick={() =>
                          onQuickStartBatch(
                            `${sp.common} (${sp.botanical})`,
                            sp.seedMonths.includes(mNum) ? 'Seed Tray' : 'Semi-Hardwood Cutting'
                          )
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-stone-300 bg-white hover:bg-pounamu-50 text-stone-800 text-[11px] font-semibold whitespace-nowrap cursor-pointer"
                      >
                        <Plus className="w-3 h-3" /> Batch
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Add Custom Species Form */}
        <form onSubmit={handleAdd} className="border-t border-stone-100 pt-5 space-y-3 no-print">
          <h4 className="text-sm font-bold text-stone-900">
            Add Custom Native Species to Propagation Calendar
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              required
              value={common}
              onChange={(e) => setCommon(e.target.value)}
              placeholder="Common / Māori Name (e.g. Kōwhai)"
              className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs"
            />
            <input
              type="text"
              required
              value={botanical}
              onChange={(e) => setBotanical(e.target.value)}
              placeholder="Botanical Name (e.g. Sophora tetraptera)"
              className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs italic"
            />
            <input
              type="text"
              required
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Seed, cutting & verge notes"
              className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <span className="font-semibold text-pounamu-800 block mb-1.5">
                Seed Harvest Months
              </span>
              <div className="flex flex-wrap gap-1.5">
                {MONTHS.map((m) => {
                  const num = m.idx + 1;
                  const active = seedMonths.includes(num);
                  return (
                    <button
                      key={num}
                      type="button"
                      onClick={() => toggleMonthNum(seedMonths, setSeedMonths, num)}
                      className={`px-2.5 py-1 rounded border text-[11px] font-medium cursor-pointer ${
                        active
                          ? 'bg-pounamu-700 text-white border-pounamu-700'
                          : 'bg-white text-stone-700 border-stone-300'
                      }`}
                    >
                      {m.short}
                    </button>
                  );
                })}
              </div>
            </div>
            <div>
              <span className="font-semibold text-kowhai-700 block mb-1.5">
                Cutting / Clone Months
              </span>
              <div className="flex flex-wrap gap-1.5">
                {MONTHS.map((m) => {
                  const num = m.idx + 1;
                  const active = cutMonths.includes(num);
                  return (
                    <button
                      key={num}
                      type="button"
                      onClick={() => toggleMonthNum(cutMonths, setCutMonths, num)}
                      className={`px-2.5 py-1 rounded border text-[11px] font-medium cursor-pointer ${
                        active
                          ? 'bg-kowhai-600 text-white border-kowhai-600'
                          : 'bg-white text-stone-700 border-stone-300'
                      }`}
                    >
                      {m.short}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="flex items-center gap-2 text-xs font-medium text-stone-700 cursor-pointer">
              <input
                type="checkbox"
                checked={verge}
                onChange={(e) => setVerge(e.target.checked)}
                className="rounded text-pounamu-700"
              />
              Suitable for road verges / berms (&lt;600mm sightline safe)
            </label>
            <button
              type="submit"
              className="bg-pounamu-800 hover:bg-pounamu-900 text-white font-semibold px-4 py-2 rounded-lg text-xs cursor-pointer"
            >
              Save Native Species
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
