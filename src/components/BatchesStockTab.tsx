import React, { useState } from 'react';
import { PropagationBatch, SeedLot, StockLine } from '../types/nursery';
import { formatNZD } from '../utils/format';
import { Trash2, ArrowUpRight } from 'lucide-react';

interface BatchesStockTabProps {
  batches: PropagationBatch[];
  stock: StockLine[];
  seedBank: SeedLot[];
  onAddBatch: (batch: Omit<PropagationBatch, 'id'>) => void;
  onAdvanceBatchDays: (id: string, days: number) => void;
  onPotUpBatch: (batchId: string, grade: string, price: number) => void;
  onDeleteBatch: (id: string) => void;
  onAddStock: (line: Omit<StockLine, 'id'>) => void;
  onCycleStockStage: (id: string) => void;
  onDeleteStock: (id: string) => void;
  onAddSeedLot: (lot: Omit<SeedLot, 'id'>) => void;
  onDeleteSeedLot: (id: string) => void;
}

export const BatchesStockTab: React.FC<BatchesStockTabProps> = ({
  batches,
  stock,
  seedBank,
  onAddBatch,
  onAdvanceBatchDays,
  onPotUpBatch,
  onDeleteBatch,
  onAddStock,
  onCycleStockStage,
  onDeleteStock,
  onAddSeedLot,
  onDeleteSeedLot,
}) => {
  const [pbCode, setPbCode] = useState('');
  const [pbSpecies, setPbSpecies] = useState('');
  const [pbMethod, setPbMethod] = useState('Seed Tray');
  const [pbEcosource, setPbEcosource] = useState('');
  const [pbCount, setPbCount] = useState('120');
  const [pbDays, setPbDays] = useState('42');

  const [stSpecies, setStSpecies] = useState('');
  const [stGrade, setStGrade] = useState('PB3 (1.5L)');
  const [stStage, setStStage] = useState<StockLine['stage']>('Sale-Ready');
  const [stQty, setStQty] = useState('80');
  const [stReserved, setStReserved] = useState('20');
  const [stPrice, setStPrice] = useState('8.50');

  const [sbSpecies, setSbSpecies] = useState('');
  const [sbGrams, setSbGrams] = useState('150');
  const [sbGerm, setSbGerm] = useState('78');
  const [sbStrat, setSbStrat] = useState('');

  const totalRetailValue = stock.reduce((acc, s) => acc + s.qty * s.price, 0);
  const totalAvailableUnits = stock.reduce((acc, s) => acc + Math.max(0, s.qty - s.reserved), 0);

  function submitBatch(e: React.FormEvent) {
    e.preventDefault();
    if (!pbCode.trim() || !pbSpecies.trim()) return;
    onAddBatch({
      code: pbCode.trim(),
      species: pbSpecies.trim(),
      method: pbMethod,
      ecosource: pbEcosource.trim() || 'Franklin / Pukekohe',
      count: Number(pbCount) || 50,
      daysToReady: Number(pbDays) || 40,
      startedDaysAgo: 1,
    });
    setPbCode('');
    setPbSpecies('');
    setPbEcosource('');
  }

  function submitStock(e: React.FormEvent) {
    e.preventDefault();
    if (!stSpecies.trim()) return;
    onAddStock({
      species: stSpecies.trim(),
      grade: stGrade,
      stage: stStage,
      qty: Number(stQty) || 0,
      reserved: Number(stReserved) || 0,
      price: Number(stPrice) || 0,
    });
    setStSpecies('');
  }

  function submitSeed(e: React.FormEvent) {
    e.preventDefault();
    if (!sbSpecies.trim()) return;
    onAddSeedLot({
      species: sbSpecies.trim(),
      grams: Number(sbGrams) || 0,
      germPct: Number(sbGerm) || 0,
      strat: sbStrat.trim() || 'Cool dry sealed storage',
    });
    setSbSpecies('');
    setSbStrat('');
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Live Propagation Batches */}
        <div className="bg-white rounded-xl border border-stone-200 p-6 space-y-4">
          <div className="border-b border-stone-100 pb-3">
            <p className="text-xs font-medium text-pounamu-700">Live Trays &amp; Clones · Eco-Source Provenance</p>
            <h2 className="text-lg font-bold text-stone-900 mt-0.5">Propagation Batch Lifecycle Tracker</h2>
          </div>

          <form onSubmit={submitBatch} className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pb-2 border-b border-stone-100 no-print">
            <input
              type="text"
              required
              value={pbCode}
              onChange={(e) => setPbCode(e.target.value)}
              placeholder="Batch ID (e.g. PUK-MAN-04)"
              className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs font-mono"
            />
            <input
              type="text"
              required
              value={pbSpecies}
              onChange={(e) => setPbSpecies(e.target.value)}
              placeholder="Species (e.g. Mānuka / Leptospermum)"
              className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs"
            />
            <select
              value={pbMethod}
              onChange={(e) => setPbMethod(e.target.value)}
              className="rounded-lg border border-stone-300 bg-white px-2.5 py-2 text-xs"
            >
              <option value="Seed Tray">Seed Tray</option>
              <option value="Semi-Hardwood Cutting">Semi-Hardwood Cutting</option>
              <option value="Hardwood Cutting">Hardwood Cutting</option>
              <option value="Division / Clone">Division / Clone</option>
            </select>
            <input
              type="text"
              required
              value={pbEcosource}
              onChange={(e) => setPbEcosource(e.target.value)}
              placeholder="Eco-Source (e.g. Franklin / Hunua)"
              className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs"
            />
            <input
              type="number"
              min={1}
              required
              value={pbCount}
              onChange={(e) => setPbCount(e.target.value)}
              placeholder="Units / Plugs"
              className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs font-mono tabular-nums"
            />
            <input
              type="number"
              min={7}
              max={240}
              required
              value={pbDays}
              onChange={(e) => setPbDays(e.target.value)}
              placeholder="Days to Pot-Up"
              className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs font-mono tabular-nums"
            />
            <button
              type="submit"
              className="sm:col-span-2 bg-pounamu-800 hover:bg-pounamu-900 text-white font-semibold py-2 px-4 rounded-lg text-xs cursor-pointer"
            >
              Start Propagation Batch
            </button>
          </form>

          <div className="divide-y divide-stone-100 max-h-96 overflow-y-auto">
            {batches.length === 0 ? (
              <div className="py-8 text-center text-xs text-stone-500">
                No active propagation batches. Start one above or from the Calendar tab.
              </div>
            ) : (
              batches.map((b) => {
                const pct = Math.min(100, Math.round((b.startedDaysAgo / Math.max(1, b.daysToReady)) * 100));
                const ready = pct >= 100;
                return (
                  <div key={b.id} className="py-3 space-y-2 text-xs">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-semibold text-stone-900">
                          <span className="font-mono text-pounamu-800">{b.code}</span> · {b.species}
                        </div>
                        <div className="text-[11px] text-stone-500 mt-0.5">
                          {b.method} · Eco: {b.ecosource} · <span className="font-mono tabular-nums">{b.count}</span> units · Day{' '}
                          <span className="font-mono tabular-nums">{b.startedDaysAgo}/{b.daysToReady}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0 no-print">
                        <span
                          className={`text-[11px] font-mono tabular-nums font-semibold ${
                            ready ? 'text-pounamu-700' : 'text-kowhai-700'
                          }`}
                        >
                          {ready ? 'Ready' : `${pct}%`}
                        </span>
                        <button
                          type="button"
                          onClick={() => onAdvanceBatchDays(b.id, 7)}
                          className="px-2 py-1 rounded border border-stone-300 bg-white hover:bg-stone-50 text-stone-800 font-mono text-[11px] font-semibold cursor-pointer"
                        >
                          +7d
                        </button>
                        {ready && (
                          <button
                            type="button"
                            onClick={() => onPotUpBatch(b.id, 'PB2 (0.5L)', 6.5)}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded bg-pounamu-800 hover:bg-pounamu-900 text-white text-[11px] font-semibold cursor-pointer"
                            title="Promote batch into Pot-Grade Stock Pipeline"
                          >
                            Pot Up <ArrowUpRight className="w-3 h-3" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onDeleteBatch(b.id)}
                          className="text-stone-400 hover:text-red-600 p-1 cursor-pointer"
                          aria-label={`Delete batch ${b.code}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-stone-100 overflow-hidden">
                      <div
                        className={`h-full transition-all ${ready ? 'bg-pounamu-600' : 'bg-kowhai-500'}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Pot-Grade Stock Pipeline */}
        <div className="bg-white rounded-xl border border-stone-200 p-6 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-2 border-b border-stone-100 pb-3">
            <div>
              <p className="text-xs font-medium text-kowhai-700">Sale-Ready &amp; Reserved Inventory</p>
              <h2 className="text-lg font-bold text-stone-900 mt-0.5">
                Pot-Grade Stock Pipeline (T28 / PB2 / PB3 / PB5)
              </h2>
            </div>
            <div className="text-right text-xs font-mono tabular-nums">
              <div className="font-bold text-stone-900">{formatNZD(totalRetailValue)}</div>
              <div className="text-[11px] text-stone-500">{totalAvailableUnits} units available</div>
            </div>
          </div>

          <form onSubmit={submitStock} className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pb-2 border-b border-stone-100 no-print">
            <input
              type="text"
              required
              value={stSpecies}
              onChange={(e) => setStSpecies(e.target.value)}
              placeholder="Species (e.g. Karamū / Coprosma robusta)"
              className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs"
            />
            <select
              value={stGrade}
              onChange={(e) => setStGrade(e.target.value)}
              className="rounded-lg border border-stone-300 bg-white px-2.5 py-2 text-xs"
            >
              <option value="T28 Tube">T28 Tube</option>
              <option value="PB2 (0.5L)">PB2 (0.5L)</option>
              <option value="PB3 (1.5L)">PB3 (1.5L)</option>
              <option value="PB5 (3L)">PB5 (3L)</option>
            </select>
            <select
              value={stStage}
              onChange={(e) => setStStage(e.target.value as StockLine['stage'])}
              className="rounded-lg border border-stone-300 bg-white px-2.5 py-2 text-xs"
            >
              <option value="Sale-Ready">Sale-Ready</option>
              <option value="Hardening Off">Hardening Off</option>
              <option value="Propagating">Propagating</option>
            </select>
            <input
              type="number"
              min={0}
              required
              value={stQty}
              onChange={(e) => setStQty(e.target.value)}
              placeholder="Total Qty"
              className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs font-mono tabular-nums"
            />
            <input
              type="number"
              min={0}
              value={stReserved}
              onChange={(e) => setStReserved(e.target.value)}
              placeholder="Reserved Qty"
              className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs font-mono tabular-nums"
            />
            <input
              type="number"
              min={0}
              step="0.1"
              required
              value={stPrice}
              onChange={(e) => setStPrice(e.target.value)}
              placeholder="Unit Price ($)"
              className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs font-mono tabular-nums"
            />
            <button
              type="submit"
              className="sm:col-span-2 bg-pounamu-800 hover:bg-pounamu-900 text-white font-semibold py-2 px-4 rounded-lg text-xs cursor-pointer"
            >
              Add Stock Line
            </button>
          </form>

          <div className="divide-y divide-stone-100 max-h-96 overflow-y-auto">
            {stock.map((s) => {
              const avail = Math.max(0, s.qty - s.reserved);
              return (
                <div key={s.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                  <div className="min-w-0">
                    <div className="font-semibold text-stone-900">
                      {s.species} <span className="font-mono text-pounamu-800">[{s.grade}]</span>
                    </div>
                    <div className="text-[11px] text-stone-500 mt-0.5 font-mono tabular-nums">
                      <button
                        type="button"
                        onClick={() => onCycleStockStage(s.id)}
                        className="font-sans font-semibold text-pounamu-700 hover:underline cursor-pointer"
                        title="Click to cycle stage"
                      >
                        {s.stage}
                      </button>{' '}
                      · Total: {s.qty} · Reserved: {s.reserved} · Avail:{' '}
                      <strong className="text-stone-900">{avail}</strong> @ {formatNZD(s.price)}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteStock(s.id)}
                    className="text-stone-400 hover:text-red-600 p-1 cursor-pointer no-print"
                    aria-label={`Remove ${s.species}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Seed Bank Viability & Stratification Log */}
      <div className="bg-white rounded-xl border border-stone-200 p-6 space-y-4">
        <div>
          <p className="text-xs font-medium text-pounamu-700">Seed Storage &amp; Germination Testing</p>
          <h3 className="text-lg font-bold text-stone-900 mt-0.5">
            Seed Bank Viability &amp; Stratification Log
          </h3>
        </div>
        <form onSubmit={submitSeed} className="grid grid-cols-1 sm:grid-cols-5 gap-2.5 no-print">
          <input
            type="text"
            required
            value={sbSpecies}
            onChange={(e) => setSbSpecies(e.target.value)}
            placeholder="Species (e.g. Kōwhai)"
            className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs"
          />
          <input
            type="number"
            min={1}
            step="0.1"
            required
            value={sbGrams}
            onChange={(e) => setSbGrams(e.target.value)}
            placeholder="Weight (g)"
            className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs font-mono tabular-nums"
          />
          <input
            type="number"
            min={0}
            max={100}
            required
            value={sbGerm}
            onChange={(e) => setSbGerm(e.target.value)}
            placeholder="Germ %"
            className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs font-mono tabular-nums"
          />
          <input
            type="text"
            required
            value={sbStrat}
            onChange={(e) => setSbStrat(e.target.value)}
            placeholder="Storage / Stratification"
            className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs"
          />
          <button
            type="submit"
            className="bg-pounamu-800 hover:bg-pounamu-900 text-white font-semibold py-2 px-4 rounded-lg text-xs cursor-pointer"
          >
            Save Seed Lot
          </button>
        </form>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {seedBank.map((sb) => (
            <div key={sb.id} className="p-3.5 rounded-lg border border-stone-200 bg-stone-50/70 text-xs space-y-1">
              <div className="flex items-start justify-between gap-2">
                <div className="font-bold text-stone-900">{sb.species}</div>
                <button
                  type="button"
                  onClick={() => onDeleteSeedLot(sb.id)}
                  className="text-stone-400 hover:text-red-600 cursor-pointer no-print"
                  aria-label={`Remove seed lot ${sb.species}`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="font-mono tabular-nums text-[11px] text-stone-700">
                {sb.grams}g stored · Germ: <strong>{sb.germPct}%</strong>
              </div>
              <div className="text-[11px] text-stone-600">{sb.strat}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
