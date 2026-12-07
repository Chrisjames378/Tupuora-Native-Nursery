import React, { useState } from 'react';
import { CompostLog, WaterTankState, WormFarmState } from '../types/nursery';
import { formatNZD } from '../utils/format';

interface PottingMixTabProps {
  wormFarm: WormFarmState;
  compostLogs: CompostLog[];
  waterTank: WaterTankState;
  onUpdateWorm: (field: keyof WormFarmState, val: number) => void;
  onAddCompostLog: (pile: string, tempC: number) => void;
  onUpdateTank: (field: keyof WaterTankState, val: string | number) => void;
}

export const PottingMixTab: React.FC<PottingMixTabProps> = ({
  wormFarm,
  compostLogs,
  waterTank,
  onUpdateWorm,
  onAddCompostLog,
  onUpdateTank,
}) => {
  const [mixVol, setMixVol] = useState(100);
  const [cmpPile, setCmpPile] = useState('');
  const [cmpTemp, setCmpTemp] = useState('60');

  const compostL = mixVol * 0.25;
  const castingsL = mixVol * 0.15;
  const barkL = mixVol * 0.4;
  const fretL = mixVol * 0.2;
  const slowReleaseGrams = Math.round(mixVol * 2.5);
  const limeGrams = Math.round(mixVol * 1.2);
  const estCost = mixVol * 0.42;

  const brewer = Number(wormFarm.brewerLitres) || 20;
  const castingsNeeded = Math.max(0.5, brewer * 0.05).toFixed(1);

  const tankPct = Math.min(
    100,
    Math.round(((Number(waterTank.currentLitres) || 0) / Math.max(1, Number(waterTank.capacityLitres) || 1)) * 100)
  );
  const estDaysReserve = Math.round((Number(waterTank.currentLitres) || 0) / 240);

  function submitCompost(e: React.FormEvent) {
    e.preventDefault();
    if (!cmpPile.trim()) return;
    onAddCompostLog(cmpPile.trim(), Number(cmpTemp) || 20);
    setCmpPile('');
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Custom Native Potting Mix Calculator */}
        <div className="bg-white rounded-xl border border-stone-200 p-6 space-y-5">
          <div>
            <p className="text-xs font-medium text-pounamu-700">
              Low-Phosphorus Homemade Substrate &amp; Fret (Grit)
            </p>
            <h2 className="text-xl font-bold text-stone-900 mt-0.5">
              Custom Native Potting Mix Calculator
            </h2>
            <p className="text-xs text-stone-500 mt-1">
              Blends screened compost, worm castings, aged bark fines, and pumice/quartz fret for sharp drainage without excess phosphorus.
            </p>
          </div>

          <div className="space-y-3 border-y border-stone-100 py-4">
            <div className="flex items-center justify-between">
              <label htmlFor="mix-volume" className="text-xs font-semibold text-stone-800">
                Target Batch Volume
              </label>
              <span className="text-sm font-mono tabular-nums font-bold text-pounamu-800">
                {mixVol} L
              </span>
            </div>
            <input
              id="mix-volume"
              type="range"
              min={20}
              max={1000}
              step={10}
              value={mixVol}
              onChange={(e) => setMixVol(Number(e.target.value))}
              className="w-full accent-pounamu-700 cursor-pointer"
            />
            <div className="flex flex-wrap gap-1.5 no-print">
              {[50, 100, 250, 500, 1000].map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setMixVol(v)}
                  className={`px-3 py-1 rounded-md border text-xs font-mono tabular-nums font-semibold cursor-pointer ${
                    mixVol === v
                      ? 'bg-pounamu-800 text-white border-pounamu-800'
                      : 'bg-white text-stone-700 border-stone-300 hover:bg-stone-50'
                  }`}
                >
                  {v} L
                </button>
              ))}
            </div>
          </div>

          {/* Ratio Visual Bar */}
          <div className="space-y-2">
            <div className="flex h-3 w-full rounded-full overflow-hidden">
              <div className="bg-pounamu-700 w-[25%]" title="25% Screened Compost" />
              <div className="bg-kowhai-600 w-[15%]" title="15% Worm Castings" />
              <div className="bg-stone-700 w-[40%]" title="40% Aged Bark Fines" />
              <div className="bg-stone-300 w-[20%]" title="20% Fret / Pumice / Grit" />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1 text-xs">
              <div>
                <div className="text-stone-500">Compost (25%)</div>
                <div className="font-mono tabular-nums text-base font-bold text-pounamu-800">
                  {compostL.toFixed(1)} L
                </div>
              </div>
              <div>
                <div className="text-stone-500">Castings (15%)</div>
                <div className="font-mono tabular-nums text-base font-bold text-kowhai-700">
                  {castingsL.toFixed(1)} L
                </div>
              </div>
              <div>
                <div className="text-stone-500">Bark Fines (40%)</div>
                <div className="font-mono tabular-nums text-base font-bold text-stone-900">
                  {barkL.toFixed(1)} L
                </div>
              </div>
              <div>
                <div className="text-stone-500">Fret / Grit (20%)</div>
                <div className="font-mono tabular-nums text-base font-bold text-stone-700">
                  {fretL.toFixed(1)} L
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-stone-100 pt-4 space-y-2 text-xs text-stone-700">
            <div className="font-bold text-stone-900">Native Nutrition, Pot Yield &amp; Cost Guide</div>
            <p>
              Low-P native slow-release guide: ~<strong className="font-mono tabular-nums">{slowReleaseGrams} g</strong> controlled-release low-phosphorus native fertiliser + ~<strong className="font-mono tabular-nums">{limeGrams} g</strong> agricultural lime if pH drops below 5.5.
            </p>
            <p className="font-semibold text-pounamu-800 font-mono tabular-nums">
              Est. cost: {formatNZD(estCost)} ({formatNZD(estCost / Math.max(1, mixVol))}/L) · Fills ~{Math.round(mixVol / 1.5)} PB3 (1.5L) · ~{Math.round(mixVol / 0.5)} PB2 (0.5L) · ~{Math.round(mixVol / 0.18)} T28 tubes
            </p>
            <p className="text-stone-500">
              Screen compost through 10–12 mm mesh and store on clean concrete/tarpaulin away from soil-borne pathogens.
            </p>
          </div>
        </div>

        {/* Worm Farm & Thermophilic Compost */}
        <div className="bg-white rounded-xl border border-stone-200 p-6 space-y-5">
          <div>
            <p className="text-xs font-medium text-kowhai-700">Vermiculture &amp; Aerated Worm Tea</p>
            <h2 className="text-xl font-bold text-stone-900 mt-0.5">
              Worm Farm Production &amp; Compost Temp Log
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 no-print">
            <div>
              <label htmlFor="worm-castings" className="block text-xs font-semibold text-stone-700 mb-1">
                Harvested Worm Castings (L)
              </label>
              <input
                id="worm-castings"
                type="number"
                min={0}
                value={wormFarm.castingsLitres}
                onChange={(e) => onUpdateWorm('castingsLitres', Number(e.target.value) || 0)}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm font-mono tabular-nums font-bold"
              />
            </div>
            <div>
              <label htmlFor="worm-bins" className="block text-xs font-semibold text-stone-700 mb-1">
                Active Worm Bins
              </label>
              <input
                id="worm-bins"
                type="number"
                min={1}
                value={wormFarm.activeBins}
                onChange={(e) => onUpdateWorm('activeBins', Number(e.target.value) || 1)}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm font-mono tabular-nums font-bold"
              />
            </div>
            <div>
              <label htmlFor="worm-scraps" className="block text-xs font-semibold text-stone-700 mb-1">
                Weekly Green Scraps (kg)
              </label>
              <input
                id="worm-scraps"
                type="number"
                min={0}
                step="0.5"
                value={wormFarm.weeklyScrapsKg}
                onChange={(e) => onUpdateWorm('weeklyScrapsKg', Number(e.target.value) || 0)}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm font-mono tabular-nums font-bold"
              />
            </div>
            <div>
              <label htmlFor="worm-brewer" className="block text-xs font-semibold text-stone-700 mb-1">
                Tea Brewer Batch (L)
              </label>
              <input
                id="worm-brewer"
                type="number"
                min={5}
                step={5}
                value={wormFarm.brewerLitres}
                onChange={(e) => onUpdateWorm('brewerLitres', Number(e.target.value) || 20)}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm font-mono tabular-nums font-bold"
              />
            </div>
          </div>

          <div className="rounded-lg bg-pounamu-50/70 border border-pounamu-200 p-4 space-y-1.5 text-xs text-stone-800">
            <div className="font-bold text-pounamu-950">Aerated Worm Tea Brewing Guide</div>
            <div>
              • Castings reserve: <strong className="font-mono tabular-nums">{wormFarm.castingsLitres} L</strong> across{' '}
              <strong className="font-mono tabular-nums">{wormFarm.activeBins}</strong> bins (~{wormFarm.weeklyScrapsKg} kg/wk scraps).
            </div>
            <div>
              • For a <strong className="font-mono tabular-nums">{brewer} L</strong> brew: add ~<strong className="font-mono tabular-nums">{castingsNeeded} L</strong> castings in mesh bag and aerate 24–36 hours.
            </div>
            <div>
              • Application: <strong>1:10</strong> root drench for transplants/verges or <strong>1:20</strong> foliar spray.
            </div>
          </div>

          <div className="border-t border-stone-100 pt-4 space-y-3 text-xs">
            <div className="font-bold text-stone-900">
              Thermophilic Compost Core Temp Log (Target: 55°C–65°C for 3+ Days)
            </div>
            <form onSubmit={submitCompost} className="grid grid-cols-1 sm:grid-cols-3 gap-2 no-print">
              <input
                type="text"
                required
                value={cmpPile}
                onChange={(e) => setCmpPile(e.target.value)}
                placeholder="Pile (e.g. Bay A Green/Bark)"
                className="rounded-lg border border-stone-300 px-3 py-1.5 text-xs"
              />
              <input
                type="number"
                min={10}
                max={85}
                required
                value={cmpTemp}
                onChange={(e) => setCmpTemp(e.target.value)}
                placeholder="Core °C"
                className="rounded-lg border border-stone-300 px-3 py-1.5 text-xs font-mono tabular-nums"
              />
              <button
                type="submit"
                className="bg-pounamu-800 hover:bg-pounamu-900 text-white font-semibold px-3 py-1.5 rounded-lg text-xs cursor-pointer"
              >
                Log Temp
              </button>
            </form>
            <div className="divide-y divide-stone-100 border border-stone-200 rounded-lg overflow-hidden max-h-36 overflow-y-auto">
              {compostLogs.map((c) => {
                const hot = c.tempC >= 55;
                return (
                  <div key={c.id} className="flex items-center justify-between px-3 py-2 bg-white">
                    <span className="font-medium text-stone-800">{c.pile}</span>
                    <span
                      className={`font-mono tabular-nums font-semibold ${
                        hot ? 'text-pounamu-700' : 'text-stone-600'
                      }`}
                    >
                      {c.tempC}°C · {hot ? 'Active Pathogen Kill' : 'Curing'} ({c.day})
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Rainwater Tank & Mist Schedule */}
      <div className="bg-white rounded-xl border border-stone-200 p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-pounamu-700">On-Site Nursery Water Reserve</p>
            <h3 className="text-lg font-bold text-stone-900 mt-0.5">
              Rainwater Tank &amp; Mist / Irrigation Tracker
            </h3>
          </div>
          <div className="text-xs font-mono tabular-nums font-bold text-stone-800">
            {tankPct}% Full · {waterTank.currentLitres.toLocaleString('en-NZ')} L / {waterTank.capacityLitres.toLocaleString('en-NZ')} L · ~{estDaysReserve} days reserve
          </div>
        </div>

        <div className="w-full h-2.5 rounded-full bg-stone-100 overflow-hidden">
          <div
            className={`h-full transition-all ${tankPct < 25 ? 'bg-red-600' : 'bg-pounamu-600'}`}
            style={{ width: `${tankPct}%` }}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 no-print">
          <div>
            <label htmlFor="tank-cap" className="block text-xs font-semibold text-stone-700 mb-1">
              Tank Capacity (L)
            </label>
            <input
              id="tank-cap"
              type="number"
              min={500}
              step={500}
              value={waterTank.capacityLitres}
              onChange={(e) => onUpdateTank('capacityLitres', Number(e.target.value) || 5000)}
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-xs font-mono tabular-nums font-bold"
            />
          </div>
          <div>
            <label htmlFor="tank-cur" className="block text-xs font-semibold text-stone-700 mb-1">
              Current Water Level (L)
            </label>
            <input
              id="tank-cur"
              type="number"
              min={0}
              step={100}
              value={waterTank.currentLitres}
              onChange={(e) => onUpdateTank('currentLitres', Number(e.target.value) || 0)}
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-xs font-mono tabular-nums font-bold"
            />
          </div>
          <div>
            <label htmlFor="tank-cycle" className="block text-xs font-semibold text-stone-700 mb-1">
              Mist / Irrigation Schedule
            </label>
            <input
              id="tank-cycle"
              type="text"
              value={waterTank.mistSchedule}
              onChange={(e) => onUpdateTank('mistSchedule', e.target.value)}
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-xs"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
