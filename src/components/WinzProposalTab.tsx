import React, { useState } from 'react';
import { NurseryWorkspaceState } from '../types/nursery';
import { WINZ_CAP } from '../data/defaults';
import { formatNZD } from '../utils/format';
import { Trash2, Sparkles, Check, Printer } from 'lucide-react';

interface WinzProposalTabProps {
  state: NurseryWorkspaceState;
  onUpdateBusiness: (field: keyof NurseryWorkspaceState['business'], value: string | number) => void;
  onAddBudgetItem: (item: { item: string; category: string; cost: number; essential: boolean }) => void;
  onDeleteBudgetItem: (id: string) => void;
  onToggleBudgetEssential: (id: string) => void;
  onToggleChecklist: (id: string) => void;
  onAddWinzDraw: (entry: { week: string; gross: number; draw: number }) => void;
  onDeleteWinzDraw: (id: string) => void;
  onNotify: (msg: string) => void;
}

export const WinzProposalTab: React.FC<WinzProposalTabProps> = ({
  state,
  onUpdateBusiness,
  onAddBudgetItem,
  onDeleteBudgetItem,
  onToggleBudgetEssential,
  onToggleChecklist,
  onAddWinzDraw,
  onDeleteWinzDraw,
  onNotify,
}) => {
  const [budItem, setBudItem] = useState('');
  const [budCat, setBudCat] = useState('Propagation & Shade');
  const [budCost, setBudCost] = useState('');
  const [budEssential, setBudEssential] = useState(true);

  const [wdWeek, setWdWeek] = useState('');
  const [wdGross, setWdGross] = useState('');
  const [wdDraw, setWdDraw] = useState('');

  const [drafting, setDrafting] = useState(false);
  const [draftError, setDraftError] = useState<string | null>(null);
  const [growthRatePct, setGrowthRatePct] = useState(8);

  const totalSpend = state.budgetItems.reduce((acc, b) => acc + (Number(b.cost) || 0), 0);
  const budgetPct = Math.min(100, (totalSpend / WINZ_CAP) * 100);
  const remainingCap = WINZ_CAP - totalSpend;

  const salesTotal = state.sales.reduce((acc, s) => acc + (Number(s.qty) || 0) * (Number(s.unitPrice) || 0), 0);
  const targetWeekly = Number(state.business.weeklyDrawings) || 450;
  const loggedWeeks = Math.max(1, state.winzDraws.length);
  const avgGross = state.winzDraws.length
    ? state.winzDraws.reduce((acc, w) => acc + (Number(w.gross) || 0), 0) / loggedWeeks
    : 0;
  const avgDraw = state.winzDraws.length
    ? state.winzDraws.reduce((acc, w) => acc + (Number(w.draw) || 0), 0) / loggedWeeks
    : 0;
  const variance = avgDraw - targetWeekly;

  const doneChecklist = state.checklist.filter((c) => c.done).length;

  // Build 24-week WINZ cashflow projection
  const baseWeeklySales = Math.max(avgGross || 650, 500);
  const forecastWeeks = Array.from({ length: 12 }, (_, idx) => {
    const wkNum = (idx + 1) * 2;
    const projectedSales = baseWeeklySales * Math.pow(1 + growthRatePct / 100, idx * 0.65);
    const operatingCosts = projectedSales * 0.24 + 120;
    const netBeforeDraw = projectedSales - operatingCosts;
    return { wkNum, projectedSales, netBeforeDraw, drawTarget: targetWeekly };
  });
  const maxChartVal = Math.max(...forecastWeeks.map((w) => Math.max(w.projectedSales, w.drawTarget)), 1000);

  async function handleAiDraftWinz() {
    setDrafting(true);
    setDraftError(null);
    try {
      const res = await fetch('/api/swarm/draft-winz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          business: state.business,
          budgetItems: state.budgetItems,
          stock: state.stock,
          sales: state.sales,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to generate WINZ draft.');
      }
      if (data.draft) {
        onUpdateBusiness('summary', data.draft.summary);
        onUpdateBusiness('productionModel', data.draft.productionModel);
        onUpdateBusiness('marketPlan', data.draft.marketPlan);
        onNotify('WINZ business plan sections upgraded using Gemini 4 Hydrogen.');
      }
    } catch (err) {
      const msg = (err as Error).message || 'Unable to reach Gemini Interactions API.';
      setDraftError(msg);
      onNotify(msg);
    } finally {
      setDrafting(false);
    }
  }

  function submitBudget(e: React.FormEvent) {
    e.preventDefault();
    if (!budItem.trim()) return;
    onAddBudgetItem({
      item: budItem.trim(),
      category: budCat,
      cost: Number(budCost) || 0,
      essential: budEssential,
    });
    setBudItem('');
    setBudCost('');
    setBudEssential(true);
  }

  function submitDraw(e: React.FormEvent) {
    e.preventDefault();
    if (!wdWeek.trim()) return;
    onAddWinzDraw({
      week: wdWeek.trim(),
      gross: Number(wdGross) || 0,
      draw: Number(wdDraw) || 0,
    });
    setWdWeek('');
    setWdGross('');
    setWdDraw('');
  }

  // Category totals
  const categoryTotals = state.budgetItems.reduce<Record<string, number>>((acc, item) => {
    acc[item.category] = (acc[item.category] || 0) + (Number(item.cost) || 0);
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Left 2 Columns: WINZ Narrative & Forecast */}
        <div className="xl:col-span-2 bg-white rounded-xl border border-stone-200 p-6 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-stone-100 pb-4">
            <div>
              <p className="text-xs font-medium text-pounamu-700">
                Work and Income NZ · Self-Employment Start-Up Grant · $10,000.00 NZD Cap
              </p>
              <h2 className="text-xl font-bold text-stone-900 mt-1">
                Business Plan &amp; Start-Up Proposal
              </h2>
            </div>
            <div className="flex items-center gap-2 no-print">
              <button
                type="button"
                onClick={handleAiDraftWinz}
                disabled={drafting}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-pounamu-800 hover:bg-pounamu-900 disabled:opacity-60 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                {drafting ? 'Drafting with Gemini 4...' : 'AI Upgrade Narrative'}
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 text-stone-800 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                Print Dossier
              </button>
            </div>
          </div>

          {draftError && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800">
              Gemini draft error: {draftError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="biz-name" className="block text-xs font-semibold text-stone-700 mb-1.5">
                Business / Trading Name
              </label>
              <input
                id="biz-name"
                type="text"
                value={state.business.businessName}
                onChange={(e) => onUpdateBusiness('businessName', e.target.value)}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:ring-2 focus:ring-pounamu-600 focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="biz-location" className="block text-xs font-semibold text-stone-700 mb-1.5">
                Location / Eco-Sourcing Zone
              </label>
              <input
                id="biz-location"
                type="text"
                value={state.business.location}
                onChange={(e) => onUpdateBusiness('location', e.target.value)}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:ring-2 focus:ring-pounamu-600 focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="biz-owner" className="block text-xs font-semibold text-stone-700 mb-1.5">
                Applicant Name
              </label>
              <input
                id="biz-owner"
                type="text"
                value={state.business.ownerName}
                onChange={(e) => onUpdateBusiness('ownerName', e.target.value)}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:ring-2 focus:ring-pounamu-600 focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="biz-drawings" className="block text-xs font-semibold text-stone-700 mb-1.5">
                Target Weekly Owner Drawings ($ NZD)
              </label>
              <input
                id="biz-drawings"
                type="number"
                min={0}
                step={25}
                value={state.business.weeklyDrawings}
                onChange={(e) => onUpdateBusiness('weeklyDrawings', Number(e.target.value) || 0)}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm font-mono tabular-nums focus:ring-2 focus:ring-pounamu-600 focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label htmlFor="biz-summary" className="block text-xs font-semibold text-stone-700 mb-1.5">
                01. Executive Summary &amp; WINZ Viability Case
              </label>
              <textarea
                id="biz-summary"
                rows={3}
                value={state.business.summary}
                onChange={(e) => onUpdateBusiness('summary', e.target.value)}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm leading-relaxed focus:ring-2 focus:ring-pounamu-600 focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="biz-production" className="block text-xs font-semibold text-stone-700 mb-1.5">
                02. Circular Production Model (Seed, Cuttings, Compost, Worm Farm &amp; 100% Natural IPM)
              </label>
              <textarea
                id="biz-production"
                rows={3}
                value={state.business.productionModel}
                onChange={(e) => onUpdateBusiness('productionModel', e.target.value)}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm leading-relaxed focus:ring-2 focus:ring-pounamu-600 focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="biz-market" className="block text-xs font-semibold text-stone-700 mb-1.5">
                03. Target Customers, Verge &amp; Council Channels &amp; Pricing
              </label>
              <textarea
                id="biz-market"
                rows={3}
                value={state.business.marketPlan}
                onChange={(e) => onUpdateBusiness('marketPlan', e.target.value)}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm leading-relaxed focus:ring-2 focus:ring-pounamu-600 focus:outline-none"
              />
            </div>
          </div>

          {/* 24-Week WINZ Viability Projection Chart */}
          <div className="border-t border-stone-100 pt-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-stone-900">
                  24-Week WINZ Cash-Flow &amp; Drawings Forecast
                </h3>
                <p className="text-xs text-stone-500">
                  Projected bi-weekly sales vs. net margin and target owner drawings ({formatNZD(targetWeekly)}/wk)
                </p>
              </div>
              <div className="flex items-center gap-2 text-xs no-print">
                <label htmlFor="growth-slider" className="text-stone-600 font-medium">
                  Bi-weekly growth: <span className="font-mono tabular-nums font-bold text-stone-900">{growthRatePct}%</span>
                </label>
                <input
                  id="growth-slider"
                  type="range"
                  min={2}
                  max={18}
                  step={1}
                  value={growthRatePct}
                  onChange={(e) => setGrowthRatePct(Number(e.target.value))}
                  className="w-24 accent-pounamu-700 cursor-pointer"
                />
              </div>
            </div>

            <div className="bg-stone-50 rounded-lg border border-stone-200 p-4">
              <div className="grid grid-cols-12 gap-2 items-end h-36">
                {forecastWeeks.map((w) => {
                  const salesH = Math.max(8, Math.round((w.projectedSales / maxChartVal) * 100));
                  const netH = Math.max(4, Math.round((Math.max(0, w.netBeforeDraw) / maxChartVal) * 100));
                  return (
                    <div key={w.wkNum} className="flex flex-col items-center gap-1 h-full justify-end">
                      <div className="w-full flex items-end justify-center gap-0.5 h-full">
                        <div
                          className="w-2.5 bg-pounamu-600 rounded-t-sm transition-all"
                          style={{ height: `${salesH}%` }}
                          title={`Week ${w.wkNum} Sales: ${formatNZD(w.projectedSales)}`}
                        />
                        <div
                          className="w-2.5 bg-kowhai-500 rounded-t-sm transition-all"
                          style={{ height: `${netH}%` }}
                          title={`Week ${w.wkNum} Net Margin: ${formatNZD(w.netBeforeDraw)}`}
                        />
                      </div>
                      <span className="text-[10px] font-mono tabular-nums text-stone-500">W{w.wkNum}</span>
                    </div>
                  );
                })}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 mt-3 pt-3 border-t border-stone-200 text-xs text-stone-600">
                <div className="flex items-center gap-4">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 bg-pounamu-600 rounded-xs inline-block" /> Projected Weekly Sales
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 bg-kowhai-500 rounded-xs inline-block" /> Net Operating Margin
                  </span>
                </div>
                <span className="font-mono tabular-nums font-semibold text-stone-900">
                  Week 24 Forecast: {formatNZD(forecastWeeks[forecastWeeks.length - 1].projectedSales)}/wk
                </span>
              </div>
            </div>
          </div>

          {/* WINZ Mid-Project Variance */}
          <div className="border-t border-stone-100 pt-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-stone-900">
                WINZ Mid-Project Variance (Weeks 12–20 Check)
              </h3>
              <span
                className={`text-xs font-semibold ${
                  variance >= 0 ? 'text-pounamu-700' : 'text-kowhai-700'
                }`}
              >
                {variance >= 0 ? 'Status: On or Above Target' : 'Status: Below Target Draw'}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-2 border-y border-stone-100">
              <div>
                <div className="text-xs text-stone-500">Ledger Sales to Date</div>
                <div className="text-lg font-bold font-mono tabular-nums text-stone-900 mt-0.5">
                  {formatNZD(salesTotal)}
                </div>
              </div>
              <div>
                <div className="text-xs text-stone-500">Avg Weekly Draw / Target</div>
                <div className="text-lg font-bold font-mono tabular-nums text-stone-900 mt-0.5">
                  {formatNZD(avgDraw)} / {formatNZD(targetWeekly)}
                </div>
              </div>
              <div>
                <div className="text-xs text-stone-500">Weekly Draw Variance</div>
                <div
                  className={`text-lg font-bold font-mono tabular-nums mt-0.5 ${
                    variance >= 0 ? 'text-pounamu-700' : 'text-kowhai-700'
                  }`}
                >
                  {variance >= 0 ? '+' : ''}
                  {formatNZD(variance)}
                </div>
              </div>
            </div>
          </div>

          {/* Weekly Self-Employment Income & Drawings Log */}
          <div className="space-y-3 no-print">
            <h3 className="text-sm font-bold text-stone-900">
              WINZ Weekly Self-Employment Income &amp; Drawings Log
            </h3>
            <form onSubmit={submitDraw} className="grid grid-cols-1 sm:grid-cols-4 gap-2">
              <input
                type="text"
                required
                value={wdWeek}
                onChange={(e) => setWdWeek(e.target.value)}
                placeholder="Week (e.g. Week 4)"
                className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs focus:ring-2 focus:ring-pounamu-600 focus:outline-none"
              />
              <input
                type="number"
                step="0.01"
                min={0}
                required
                value={wdGross}
                onChange={(e) => setWdGross(e.target.value)}
                placeholder="Gross Sales ($)"
                className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs font-mono tabular-nums focus:ring-2 focus:ring-pounamu-600 focus:outline-none"
              />
              <input
                type="number"
                step="0.01"
                min={0}
                required
                value={wdDraw}
                onChange={(e) => setWdDraw(e.target.value)}
                placeholder="Owner Draw ($)"
                className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs font-mono tabular-nums focus:ring-2 focus:ring-pounamu-600 focus:outline-none"
              />
              <button
                type="submit"
                className="bg-pounamu-800 hover:bg-pounamu-900 text-white font-semibold py-2 px-4 rounded-lg text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Log Week
              </button>
            </form>
            <div className="divide-y divide-stone-100 border border-stone-200 rounded-lg overflow-hidden">
              {state.winzDraws.length === 0 ? (
                <div className="p-4 text-xs text-stone-500 text-center">
                  No weekly WINZ income or drawings logged yet.
                </div>
              ) : (
                state.winzDraws.map((w) => (
                  <div key={w.id} className="flex items-center justify-between px-3.5 py-2.5 bg-white text-xs">
                    <span className="font-semibold text-stone-900">{w.week}</span>
                    <span className="font-mono tabular-nums text-stone-600">
                      Gross: <strong className="text-stone-900">{formatNZD(w.gross)}</strong> · Draw:{' '}
                      <strong className="text-pounamu-800">{formatNZD(w.draw)}</strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => onDeleteWinzDraw(w.id)}
                      className="text-stone-400 hover:text-red-600 p-1 cursor-pointer"
                      aria-label={`Remove ${w.week}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right Column: $10k Start-Up Proposal Items */}
        <div className="bg-white rounded-xl border border-stone-200 p-6 space-y-5 h-fit">
          <div className="border-b border-stone-100 pb-4">
            <p className="text-xs font-medium text-kowhai-700">Funding Ceiling · $10,000.00 NZD</p>
            <h3 className="text-lg font-bold text-stone-900 mt-0.5">Start-Up Proposal Items</h3>
            <p className="text-xs text-stone-500 mt-1">
              Itemise shadehouse, worm farm, pots, tools, and market gear within the $10,000 WINZ cap.
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs font-semibold">
              <span className="font-mono tabular-nums text-stone-800">
                {formatNZD(totalSpend)} of $10,000.00
              </span>
              <span className="font-mono tabular-nums text-stone-600">{budgetPct.toFixed(0)}%</span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-stone-100 overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${
                  totalSpend > WINZ_CAP ? 'bg-red-600' : 'bg-pounamu-600'
                }`}
                style={{ width: `${budgetPct}%` }}
              />
            </div>
            <div className="text-xs font-mono tabular-nums text-stone-600">
              {remainingCap >= 0
                ? `${formatNZD(remainingCap)} remaining under cap`
                : `${formatNZD(Math.abs(remainingCap))} over WINZ $10k cap`}
            </div>
            {totalSpend > WINZ_CAP && (
              <div className="text-xs font-medium text-red-800 bg-red-50 border border-red-200 rounded-lg p-3">
                Total exceeds $10,000 NZD WINZ start-up cap. Trim or phase lower-priority items.
              </div>
            )}
          </div>

          {/* Category breakdown */}
          <div className="space-y-1.5 border-y border-stone-100 py-3 text-xs">
            {Object.entries(categoryTotals).map(([cat, amt]) => (
              <div key={cat} className="flex items-center justify-between text-stone-600">
                <span className="truncate pr-2">{cat}</span>
                <span className="font-mono tabular-nums font-semibold text-stone-900">{formatNZD(amt)}</span>
              </div>
            ))}
          </div>

          <form onSubmit={submitBudget} className="space-y-2.5 no-print">
            <input
              type="text"
              required
              value={budItem}
              onChange={(e) => setBudItem(e.target.value)}
              placeholder="Equipment or supply item"
              className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs focus:ring-2 focus:ring-pounamu-600 focus:outline-none"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={budCat}
                onChange={(e) => setBudCat(e.target.value)}
                className="rounded-lg border border-stone-300 bg-white px-2.5 py-2 text-xs"
              >
                <option value="Propagation & Shade">Propagation &amp; Shade</option>
                <option value="Potting Mix & Worm Farm">Potting Mix &amp; Worm Farm</option>
                <option value="Pots, Trays & Labels">Pots, Trays &amp; Labels</option>
                <option value="Tools, Water & IPM">Tools, Water &amp; IPM</option>
                <option value="Market, Verge & Admin">Market, Verge &amp; Admin</option>
              </select>
              <input
                type="number"
                min={0}
                step="0.01"
                required
                value={budCost}
                onChange={(e) => setBudCost(e.target.value)}
                placeholder="Cost ($ NZD)"
                className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs font-mono tabular-nums"
              />
            </div>
            <label className="flex items-center gap-2 text-xs text-stone-700 cursor-pointer">
              <input
                type="checkbox"
                checked={budEssential}
                onChange={(e) => setBudEssential(e.target.checked)}
                className="rounded text-pounamu-700"
              />
              Essential for Day-1 WINZ approval
            </label>
            <button
              type="submit"
              className="w-full bg-pounamu-800 hover:bg-pounamu-900 text-white font-semibold py-2 px-4 rounded-lg text-xs transition-colors cursor-pointer"
            >
              Add Proposal Item
            </button>
          </form>

          <div className="divide-y divide-stone-100 max-h-96 overflow-y-auto">
            {state.budgetItems.map((b) => (
              <div key={b.id} className="py-3 flex items-start justify-between gap-3 text-xs">
                <div className="min-w-0">
                  <div className="font-semibold text-stone-900">{b.item}</div>
                  <div className="text-stone-500 mt-0.5 flex items-center gap-2">
                    <span>{b.category}</span>
                    <span>·</span>
                    <button
                      type="button"
                      onClick={() => onToggleBudgetEssential(b.id)}
                      className={`font-medium cursor-pointer hover:underline ${
                        b.essential ? 'text-pounamu-700' : 'text-stone-500'
                      }`}
                    >
                      {b.essential ? 'Day-1 Essential' : 'Optional Phase'}
                    </button>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="font-mono tabular-nums font-bold text-stone-900">
                    {formatNZD(b.cost)}
                  </span>
                  <button
                    type="button"
                    onClick={() => onDeleteBudgetItem(b.id)}
                    className="text-stone-400 hover:text-red-600 p-1 cursor-pointer no-print"
                    aria-label={`Delete ${b.item}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Regulatory & WINZ Readiness Checklist */}
      <div className="bg-white rounded-xl border border-stone-200 p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-stone-900">
              WINZ Self-Employment &amp; NZ Nursery Readiness Checklist
            </h3>
            <p className="text-xs text-stone-500">
              Track milestones required for your WINZ Case Manager meeting, IRD/bank setup, and biosecurity compliance.
            </p>
          </div>
          <span className="text-xs font-mono tabular-nums font-semibold text-stone-700">
            {doneChecklist} / {state.checklist.length} completed
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {state.checklist.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onToggleChecklist(item.id)}
              className={`flex items-start gap-3 p-3.5 rounded-lg border text-left text-xs transition-colors cursor-pointer ${
                item.done
                  ? 'bg-pounamu-50/50 border-pounamu-200 text-stone-500'
                  : 'bg-white border-stone-200 text-stone-800 hover:bg-stone-50'
              }`}
            >
              <span
                className={`mt-0.5 w-4 h-4 rounded flex items-center justify-center shrink-0 border ${
                  item.done
                    ? 'bg-pounamu-700 border-pounamu-700 text-white'
                    : 'bg-white border-stone-300'
                }`}
              >
                {item.done && <Check className="w-3 h-3" />}
              </span>
              <span className={item.done ? 'line-through' : 'font-medium'}>{item.text}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
