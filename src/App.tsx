import React, { useEffect, useRef, useState } from 'react';
import {
  Calendar,
  FileSpreadsheet,
  Layers,
  Leaf,
  Menu,
  Radar,
  Route,
  ShieldCheck,
  Sparkles,
  Sprout,
  Store,
  X,
  RotateCcw,
  Printer,
} from 'lucide-react';
import {
  GeminiSwarmAudit,
  NativeSpecies,
  NurseryWorkspaceState,
  PortfolioPhoto,
  PriceRule,
  PropagationBatch,
  SaleRecord,
  SalesChannel,
  SeedLot,
  StockLine,
  TabId,
  TenderItem,
} from './types/nursery';
import { createDefaultState, MONTHS, WINZ_CAP } from './data/defaults';
import { formatNZD } from './utils/format';
import { WinzProposalTab } from './components/WinzProposalTab';
import { CalendarTab } from './components/CalendarTab';
import { BatchesStockTab } from './components/BatchesStockTab';
import { PottingMixTab } from './components/PottingMixTab';
import { VergesTendersTab } from './components/VergesTendersTab';
import { SalesPortfolioTab } from './components/SalesPortfolioTab';
import { BiosecurityTab } from './components/BiosecurityTab';
import { SwarmTab } from './components/SwarmTab';
import { IntegrationsTab } from './components/IntegrationsTab';
import { RadarPolarTab } from './components/RadarPolarTab';

const STORAGE_KEY = 'tupuora_native_nursery_os_v3';

const NAV_MODULES: Array<{ id: TabId; label: string; shortLabel: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'winz', label: '01. WINZ $10k Proposal', shortLabel: 'WINZ Proposal', icon: FileSpreadsheet },
  { id: 'calendar', label: '02. Seed & Cutting Calendar', shortLabel: 'Calendar', icon: Calendar },
  { id: 'batches', label: '03. Batches, Seeds & Stock', shortLabel: 'Batches & Stock', icon: Layers },
  { id: 'mix', label: '04. Potting Mix & Worms', shortLabel: 'Mix & Worms', icon: Sprout },
  { id: 'verges', label: '05. Road Verges & Tenders', shortLabel: 'Verges & Tenders', icon: Route },
  { id: 'sales', label: '06. Sales & Portfolio', shortLabel: 'Sales & Photos', icon: Store },
  { id: 'biosecurity', label: '07. Natural IPM & Permits', shortLabel: 'Natural IPM', icon: ShieldCheck },
  { id: 'ai', label: '08. 24/7 Hybrid AI Swarm', shortLabel: 'AI Swarm', icon: Sparkles },
  { id: 'integrations', label: '09. Integrations & Export', shortLabel: 'Export & Invoice', icon: Leaf },
  { id: 'radar', label: '10. Rain Radar & Polar Pass', shortLabel: 'Rain Radar', icon: Radar },
];

function loadLocalState(): NurseryWorkspaceState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw);
    const def = createDefaultState();
    return {
      ...def,
      ...parsed,
      business: { ...def.business, ...(parsed.business || {}) },
      wormFarm: { ...def.wormFarm, ...(parsed.wormFarm || {}) },
      waterTank: { ...def.waterTank, ...(parsed.waterTank || {}) },
    };
  } catch {
    return createDefaultState();
  }
}

export default function App() {
  const [state, setState] = useState<NurseryWorkspaceState>(() => loadLocalState());
  const [activeTab, setActiveTab] = useState<TabId>('winz');
  const [activeMonthIdx, setActiveMonthIdx] = useState<number>(() => new Date().getMonth());
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [serverSyncLabel, setServerSyncLabel] = useState<'Local' | 'Synced' | 'Saving'>('Local');

  const toastTimerRef = useRef<number | null>(null);
  const saveTimerRef = useRef<number | null>(null);
  const hydratedFromServerRef = useRef(false);

  function notify(msg: string) {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3200);
  }

  // Hydrate from server store on initial mount if available
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch('/api/workspace');
        if (!res.ok) return;
        const data = await res.json();
        if (!cancelled && data.exists && data.state) {
          const def = createDefaultState();
          setState({
            ...def,
            ...data.state,
            business: { ...def.business, ...(data.state.business || {}) },
            wormFarm: { ...def.wormFarm, ...(data.state.wormFarm || {}) },
            waterTank: { ...def.waterTank, ...(data.state.waterTank || {}) },
          });
          setServerSyncLabel('Synced');
        }
      } catch {
        // Keep localStorage state cleanly
      } finally {
        hydratedFromServerRef.current = true;
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Persist to localStorage & server workspace API
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }

    if (!hydratedFromServerRef.current) return;

    if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    setServerSyncLabel('Saving');
    saveTimerRef.current = window.setTimeout(async () => {
      try {
        const res = await fetch('/api/workspace', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ state }),
        });
        setServerSyncLabel(res.ok ? 'Synced' : 'Local');
      } catch {
        setServerSyncLabel('Local');
      }
    }, 650);
  }, [state]);

  // 24/7 Local Deterministic Swarm Loop
  useEffect(() => {
    if (!state.aiAutoRun) return;
    const timer = window.setInterval(() => {
      runLocalSwarmCycle();
    }, 25000);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.aiAutoRun, activeMonthIdx]);

  function runLocalSwarmCycle() {
    setState((prev) => {
      const spend = prev.budgetItems.reduce((a, b) => a + (Number(b.cost) || 0), 0);
      const mObj = MONTHS[activeMonthIdx] || MONTHS[0];
      const salesTotal = prev.sales.reduce((a, s) => a + (Number(s.qty) || 0) * (Number(s.unitPrice) || 0), 0);
      const cycles = prev.aiCycles + 1;
      const messages = [
        {
          agent: 'WINZ Budget Guardian',
          msg: `Allocated ${formatNZD(spend)} / $10,000.00 (${formatNZD(WINZ_CAP - spend)} cap remaining).`,
        },
        {
          agent: 'Seasonal Propagation Agent',
          msg: `${mObj.name} window: ${mObj.tip}`,
        },
        {
          agent: 'Worm & Substrate Agent',
          msg: `${prev.wormFarm.castingsLitres} L castings ready · Rainwater tank at ${Math.round((prev.waterTank.currentLitres / Math.max(1, prev.waterTank.capacityLitres)) * 100)}%.`,
        },
        {
          agent: 'Channel & Revenue Agent',
          msg: `Gross sales ${formatNZD(salesTotal)} across ${prev.sales.length} orders · ${prev.channelOps.filter((o) => !o.done).length} open channel ops.`,
        },
      ];
      const pick = messages[cycles % messages.length];
      const time = new Date().toLocaleTimeString('en-NZ', { hour12: false });
      return {
        ...prev,
        aiCycles: cycles,
        aiEvents: [
          { id: 'ev_' + Date.now(), time, agent: pick.agent, msg: pick.msg, source: 'local' as const },
          ...prev.aiEvents,
        ].slice(0, 30),
      };
    });
  }

  function resetDemo() {
    const fresh = createDefaultState();
    setState(fresh);
    notify('Workspace reset to Pukekohe demo defaults.');
  }

  // Computed KPI values
  const winzSpend = state.budgetItems.reduce((a, b) => a + (Number(b.cost) || 0), 0);
  const winzRemaining = WINZ_CAP - winzSpend;
  const activeMonth = MONTHS[activeMonthIdx] || MONTHS[0];
  const grossSales = state.sales.reduce((a, s) => a + (Number(s.qty) || 0) * (Number(s.unitPrice) || 0), 0);

  return (
    <div className="min-h-screen flex flex-col bg-[#f4f6f4] text-stone-900">
      {/* Top Bar Contract: 3 Zones separated by gap-8 */}
      <header className="sticky top-0 z-30 bg-white border-b border-stone-200 no-print">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Title + Mobile Menu Trigger */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="lg:hidden p-2 rounded-lg border border-stone-200 text-stone-700 hover:bg-stone-50 cursor-pointer"
              aria-label="Toggle workspace navigation"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('winz')}
              className="font-display text-lg font-bold tracking-tight text-pounamu-950 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {state.business.businessName || 'Tupuora Native Nursery'}
            </button>
          </div>

          {/* Zone 2: 5 Concise Single-Line Nav Links */}
          <nav className="hidden lg:flex items-center gap-6 text-xs font-semibold text-stone-600" aria-label="Primary sections">
            {(
              [
                ['winz', 'WINZ Proposal'],
                ['calendar', 'Propagation'],
                ['verges', 'Verges & Tenders'],
                ['ai', 'AI Swarm'],
                ['radar', 'Rain Radar'],
              ] as [TabId, string][]
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                  activeTab === id
                    ? 'border-pounamu-700 text-pounamu-950'
                    : 'border-transparent hover:text-stone-900 hover:border-stone-300'
                }`}
              >
                {label}
              </button>
            ))}
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-pounamu-800 hover:bg-pounamu-900 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              Print WINZ Dossier
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-b border-stone-200 px-4 py-3 space-y-1 no-print">
          {NAV_MODULES.map((mod) => {
            const Icon = mod.icon;
            const active = activeTab === mod.id;
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => {
                  setActiveTab(mod.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-semibold text-left cursor-pointer ${
                  active ? 'bg-pounamu-800 text-white' : 'text-stone-700 hover:bg-stone-100'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{mod.label}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Workspace Body: Desktop Sidebar + Main Viewport */}
      <div className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-6 flex gap-6">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex flex-col w-64 shrink-0 space-y-4 no-print">
          <div className="bg-white rounded-xl border border-stone-200 p-3 space-y-1">
            <div className="px-2.5 py-1.5 text-[11px] font-semibold text-stone-500">
              Nursery Workspace
            </div>
            {NAV_MODULES.map((mod) => {
              const Icon = mod.icon;
              const active = activeTab === mod.id;
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => setActiveTab(mod.id)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-left transition-colors cursor-pointer ${
                    active
                      ? 'bg-pounamu-800 text-white'
                      : 'text-stone-700 hover:bg-stone-100'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{mod.label}</span>
                </button>
              );
            })}
          </div>

          <div className="bg-white rounded-xl border border-stone-200 p-4 space-y-3 text-xs">
            <div className="text-stone-500">
              {state.business.location}
            </div>
            <div className="flex items-center justify-between text-stone-700 font-mono tabular-nums">
              <span>Workspace Store</span>
              <span className="font-semibold text-pounamu-800">{serverSyncLabel}</span>
            </div>
            <button
              type="button"
              onClick={resetDemo}
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 text-stone-700 font-semibold cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Sample Data
            </button>
          </div>
        </aside>

        {/* Main Operational Viewport */}
        <main className="flex-1 min-w-0 space-y-6">
          {/* 5-Column KPI Summary Strip */}
          <section className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4" aria-label="Nursery and WINZ KPIs">
            <div className="bg-white rounded-xl border border-stone-200 p-4">
              <div className="text-xs font-medium text-stone-500">WINZ $10k Budget</div>
              <div className="mt-1 text-lg font-bold font-mono tabular-nums text-stone-900">
                {formatNZD(winzSpend)}
              </div>
              <div className="mt-0.5 text-xs font-mono tabular-nums text-pounamu-700">
                {winzRemaining >= 0 ? `${formatNZD(winzRemaining)} left` : 'Over cap'}
              </div>
            </div>

            <div className="bg-white rounded-xl border border-stone-200 p-4">
              <div className="text-xs font-medium text-stone-500">NZ Seasonal Window</div>
              <div className="mt-1 text-lg font-bold text-kowhai-700">{activeMonth.name}</div>
              <div className="mt-0.5 text-xs text-stone-600 truncate" title={activeMonth.tip}>
                {activeMonth.tip}
              </div>
            </div>

            <div className="bg-white rounded-xl border border-stone-200 p-4">
              <div className="text-xs font-medium text-stone-500">Worm Castings Ready</div>
              <div className="mt-1 text-lg font-bold font-mono tabular-nums text-stone-900">
                {state.wormFarm.castingsLitres} L
              </div>
              <div className="mt-0.5 text-xs font-mono tabular-nums text-stone-600">
                {state.wormFarm.brewerLitres} L brewer · 1:10 / 1:20
              </div>
            </div>

            <div className="bg-white rounded-xl border border-stone-200 p-4">
              <div className="text-xs font-medium text-stone-500">Gross Sales &amp; Photos</div>
              <div className="mt-1 text-lg font-bold font-mono tabular-nums text-stone-900">
                {formatNZD(grossSales)}
              </div>
              <div className="mt-0.5 text-xs font-mono tabular-nums text-stone-600">
                {state.portfolio.length} photos · {state.sales.length} sales
              </div>
            </div>

            <div className="bg-white rounded-xl border border-stone-200 p-4 col-span-2 md:col-span-1">
              <div className="text-xs font-medium text-stone-500">AI Swarm Cycles</div>
              <div className="mt-1 text-lg font-bold font-mono tabular-nums text-pounamu-800">
                {state.aiCycles} cycles
              </div>
              <div className="mt-0.5 text-xs text-stone-600">
                {state.aiAutoRun ? '24/7 Loop Active' : 'Loop Paused'}
              </div>
            </div>
          </section>

          {/* Active Module Panel */}
          {activeTab === 'winz' && (
            <WinzProposalTab
              state={state}
              onUpdateBusiness={(field, value) =>
                setState((prev) => ({
                  ...prev,
                  business: { ...prev.business, [field]: value },
                }))
              }
              onAddBudgetItem={(item) => {
                setState((prev) => ({
                  ...prev,
                  budgetItems: [{ id: 'b_' + Date.now(), ...item }, ...prev.budgetItems],
                }));
                notify(`Added proposal item: ${item.item}`);
              }}
              onDeleteBudgetItem={(id) =>
                setState((prev) => ({
                  ...prev,
                  budgetItems: prev.budgetItems.filter((b) => b.id !== id),
                }))
              }
              onToggleBudgetEssential={(id) =>
                setState((prev) => ({
                  ...prev,
                  budgetItems: prev.budgetItems.map((b) =>
                    b.id === id ? { ...b, essential: !b.essential } : b
                  ),
                }))
              }
              onToggleChecklist={(id) =>
                setState((prev) => ({
                  ...prev,
                  checklist: prev.checklist.map((c) => (c.id === id ? { ...c, done: !c.done } : c)),
                }))
              }
              onAddWinzDraw={(entry) => {
                setState((prev) => ({
                  ...prev,
                  winzDraws: [{ id: 'wd_' + Date.now(), ...entry }, ...prev.winzDraws],
                }));
                notify(`Logged weekly draw for ${entry.week}`);
              }}
              onDeleteWinzDraw={(id) =>
                setState((prev) => ({
                  ...prev,
                  winzDraws: prev.winzDraws.filter((w) => w.id !== id),
                }))
              }
              onNotify={notify}
            />
          )}

          {activeTab === 'calendar' && (
            <CalendarTab
              species={state.species}
              activeMonthIdx={activeMonthIdx}
              onSelectMonth={setActiveMonthIdx}
              onAddSpecies={(sp: Omit<NativeSpecies, 'id'>) => {
                setState((prev) => ({
                  ...prev,
                  species: [{ id: 'sp_' + Date.now(), ...sp }, ...prev.species],
                }));
                notify(`Added ${sp.common} to calendar.`);
              }}
              onQuickStartBatch={(speciesLabel, method) => {
                const code =
                  'PUK-' +
                  speciesLabel
                    .replace(/[^A-Za-z]/g, '')
                    .slice(0, 3)
                    .toUpperCase() +
                  '-' +
                  String(state.batches.length + 1).padStart(2, '0');
                setState((prev) => ({
                  ...prev,
                  batches: [
                    {
                      id: 'pb_' + Date.now(),
                      code,
                      species: speciesLabel,
                      method,
                      ecosource: prev.business.location || 'Franklin / Pukekohe',
                      count: 100,
                      daysToReady: 42,
                      startedDaysAgo: 1,
                    },
                    ...prev.batches,
                  ],
                }));
                setActiveTab('batches');
                notify(`Started propagation batch ${code} for ${speciesLabel}.`);
              }}
            />
          )}

          {activeTab === 'batches' && (
            <BatchesStockTab
              batches={state.batches}
              stock={state.stock}
              seedBank={state.seedBank}
              onAddBatch={(batch: Omit<PropagationBatch, 'id'>) => {
                setState((prev) => ({
                  ...prev,
                  batches: [{ id: 'pb_' + Date.now(), ...batch }, ...prev.batches],
                }));
                notify(`Started batch ${batch.code}`);
              }}
              onAdvanceBatchDays={(id, days) =>
                setState((prev) => ({
                  ...prev,
                  batches: prev.batches.map((b) =>
                    b.id === id ? { ...b, startedDaysAgo: b.startedDaysAgo + days } : b
                  ),
                }))
              }
              onPotUpBatch={(batchId, grade, price) => {
                const target = state.batches.find((b) => b.id === batchId);
                if (!target) return;
                setState((prev) => ({
                  ...prev,
                  batches: prev.batches.filter((b) => b.id !== batchId),
                  stock: [
                    {
                      id: 'st_' + Date.now(),
                      species: target.species,
                      grade,
                      stage: 'Hardening Off',
                      qty: target.count,
                      reserved: 0,
                      price,
                    },
                    ...prev.stock,
                  ],
                }));
                notify(`Potted up ${target.count}x ${target.species} into ${grade} stock.`);
              }}
              onDeleteBatch={(id) =>
                setState((prev) => ({
                  ...prev,
                  batches: prev.batches.filter((b) => b.id !== id),
                }))
              }
              onAddStock={(line: Omit<StockLine, 'id'>) => {
                setState((prev) => ({
                  ...prev,
                  stock: [{ id: 'st_' + Date.now(), ...line }, ...prev.stock],
                }));
                notify(`Added stock line: ${line.species}`);
              }}
              onCycleStockStage={(id) =>
                setState((prev) => ({
                  ...prev,
                  stock: prev.stock.map((s) => {
                    if (s.id !== id) return s;
                    const nextStage: StockLine['stage'] =
                      s.stage === 'Propagating'
                        ? 'Hardening Off'
                        : s.stage === 'Hardening Off'
                        ? 'Sale-Ready'
                        : 'Propagating';
                    return { ...s, stage: nextStage };
                  }),
                }))
              }
              onDeleteStock={(id) =>
                setState((prev) => ({
                  ...prev,
                  stock: prev.stock.filter((s) => s.id !== id),
                }))
              }
              onAddSeedLot={(lot: Omit<SeedLot, 'id'>) => {
                setState((prev) => ({
                  ...prev,
                  seedBank: [{ id: 'sb_' + Date.now(), ...lot }, ...prev.seedBank],
                }));
                notify(`Saved seed lot: ${lot.species}`);
              }}
              onDeleteSeedLot={(id) =>
                setState((prev) => ({
                  ...prev,
                  seedBank: prev.seedBank.filter((sb) => sb.id !== id),
                }))
              }
            />
          )}

          {activeTab === 'mix' && (
            <PottingMixTab
              wormFarm={state.wormFarm}
              compostLogs={state.compostLogs}
              waterTank={state.waterTank}
              onUpdateWorm={(field, val) =>
                setState((prev) => ({
                  ...prev,
                  wormFarm: { ...prev.wormFarm, [field]: val },
                }))
              }
              onAddCompostLog={(pile, tempC) => {
                setState((prev) => ({
                  ...prev,
                  compostLogs: [
                    { id: 'cmp_' + Date.now(), pile, tempC, day: 'Logged Today' },
                    ...prev.compostLogs,
                  ],
                }));
                notify(`Logged ${tempC}°C core temp for ${pile}`);
              }}
              onUpdateTank={(field, val) =>
                setState((prev) => ({
                  ...prev,
                  waterTank: { ...prev.waterTank, [field]: val },
                }))
              }
            />
          )}

          {activeTab === 'verges' && (
            <VergesTendersTab
              species={state.species}
              survivalChecks={state.survivalChecks}
              tenders={state.tenders}
              onConvertVergeToSale={({ client, area, plants, mulchM3, total }) => {
                setState((prev) => ({
                  ...prev,
                  sales: [
                    {
                      id: 's_' + Date.now(),
                      date: new Date().toISOString().slice(0, 10),
                      customer: client,
                      item: `Road Verge Package (${area.toFixed(1)}m², ${plants}x natives + ${mulchM3}m³ mulch)`,
                      qty: 1,
                      unitPrice: total,
                      channel: 'Road Verge',
                    },
                    ...prev.sales,
                  ],
                }));
                notify(`Added ${formatNZD(total)} verge quote to Sales Ledger.`);
              }}
              onOpenInvoicePreview={() => {
                setActiveTab('integrations');
                notify('Opened Customer Quote / Invoice Preview.');
              }}
              onAddSurvivalCheck={(site, survivalPct, note) => {
                setState((prev) => ({
                  ...prev,
                  survivalChecks: [
                    { id: 'sv_' + Date.now(), site, survivalPct, note },
                    ...prev.survivalChecks,
                  ],
                }));
                notify(`Logged ${survivalPct}% survival check for ${site}`);
              }}
              onAddTender={(org, value) => {
                setState((prev) => ({
                  ...prev,
                  tenders: [{ id: 'tn_' + Date.now(), org, value, status: 'Quoted' }, ...prev.tenders],
                }));
                notify(`Added tender quote for ${org}`);
              }}
              onCycleTenderStatus={(id) =>
                setState((prev) => ({
                  ...prev,
                  tenders: prev.tenders.map((t) => {
                    if (t.id !== id) return t;
                    const order: TenderItem['status'][] = ['Quoted', 'Shortlisted', 'Awarded', 'In Review'];
                    const next = order[(order.indexOf(t.status) + 1) % order.length];
                    return { ...t, status: next };
                  }),
                }))
              }
            />
          )}

          {activeTab === 'sales' && (
            <SalesPortfolioTab
              sales={state.sales}
              channelOps={state.channelOps}
              priceMatrix={state.priceMatrix}
              portfolio={state.portfolio}
              onAddSale={(sale: Omit<SaleRecord, 'id'>) => {
                setState((prev) => ({
                  ...prev,
                  sales: [{ id: 's_' + Date.now(), ...sale }, ...prev.sales],
                }));
                notify(`Recorded sale for ${sale.customer}`);
              }}
              onDeleteSale={(id) =>
                setState((prev) => ({
                  ...prev,
                  sales: prev.sales.filter((s) => s.id !== id),
                }))
              }
              onAddChannelOp={(op: { channel: SalesChannel; title: string; amount: number; notes: string }) => {
                setState((prev) => ({
                  ...prev,
                  channelOps: [{ id: 'co_' + Date.now(), ...op, done: false }, ...prev.channelOps],
                }));
                notify(`Saved channel op: ${op.title}`);
              }}
              onToggleChannelOp={(id) =>
                setState((prev) => ({
                  ...prev,
                  channelOps: prev.channelOps.map((o) => (o.id === id ? { ...o, done: !o.done } : o)),
                }))
              }
              onDeleteChannelOp={(id) =>
                setState((prev) => ({
                  ...prev,
                  channelOps: prev.channelOps.filter((o) => o.id !== id),
                }))
              }
              onAddPriceRule={(rule: Omit<PriceRule, 'id'>) => {
                setState((prev) => ({
                  ...prev,
                  priceMatrix: [{ id: 'pm_' + Date.now(), ...rule }, ...prev.priceMatrix],
                }));
                notify(`Added price rule for ${rule.potSize}`);
              }}
              onDeletePriceRule={(id) =>
                setState((prev) => ({
                  ...prev,
                  priceMatrix: prev.priceMatrix.filter((r) => r.id !== id),
                }))
              }
              onAddPhoto={(photo: Omit<PortfolioPhoto, 'id' | 'date'>) => {
                setState((prev) => ({
                  ...prev,
                  portfolio: [
                    {
                      id: 'ph_' + Date.now(),
                      ...photo,
                      date: new Date().toLocaleDateString('en-NZ'),
                    },
                    ...prev.portfolio,
                  ],
                }));
                notify(`Added photo: ${photo.title}`);
              }}
              onDeletePhoto={(id) =>
                setState((prev) => ({
                  ...prev,
                  portfolio: prev.portfolio.filter((p) => p.id !== id),
                }))
              }
              onNotify={notify}
            />
          )}

          {activeTab === 'biosecurity' && (
            <BiosecurityTab
              naturalIpmLogs={state.naturalIpmLogs}
              ecoPermits={state.ecoPermits}
              onAddIpmLog={(log) => {
                setState((prev) => ({
                  ...prev,
                  naturalIpmLogs: [
                    {
                      id: 'ipm_' + Date.now(),
                      ...log,
                      date: new Date().toISOString().slice(0, 10),
                    },
                    ...prev.naturalIpmLogs,
                  ],
                }));
                notify(`Logged natural IPM application on ${log.target}`);
              }}
              onAddEcoPermit={(permit) => {
                setState((prev) => ({
                  ...prev,
                  ecoPermits: [{ id: 'perm_' + Date.now(), ...permit }, ...prev.ecoPermits],
                }));
                notify(`Saved eco-sourcing permission for ${permit.site}`);
              }}
            />
          )}

          {activeTab === 'ai' && (
            <SwarmTab
              state={state}
              activeMonthIdx={activeMonthIdx}
              onRunLocalCycle={() => {
                runLocalSwarmCycle();
                notify('Local deterministic swarm cycle completed.');
              }}
              onToggleAutoRun={() =>
                setState((prev) => {
                  const next = !prev.aiAutoRun;
                  notify(next ? '24/7 AI Swarm loop resumed.' : '24/7 AI Swarm loop paused.');
                  return { ...prev, aiAutoRun: next };
                })
              }
              onSaveAudit={(audit: GeminiSwarmAudit) => {
                setState((prev) => ({
                  ...prev,
                  aiCycles: prev.aiCycles + 1,
                  lastGeminiAudit: audit,
                }));
                notify('Gemini 4 Hydrogen 6-agent audit complete.');
              }}
              onAppendEvent={(agent, msg, source) =>
                setState((prev) => ({
                  ...prev,
                  aiEvents: [
                    {
                      id: 'ev_' + Date.now(),
                      time: new Date().toLocaleTimeString('en-NZ', { hour12: false }),
                      agent,
                      msg,
                      source,
                    },
                    ...prev.aiEvents,
                  ].slice(0, 30),
                }))
              }
            />
          )}

          {activeTab === 'integrations' && (
            <IntegrationsTab
              state={state}
              onImportState={(imported) => {
                const def = createDefaultState();
                setState({
                  ...def,
                  ...imported,
                  business: { ...def.business, ...(imported.business || {}) },
                  wormFarm: { ...def.wormFarm, ...(imported.wormFarm || {}) },
                  waterTank: { ...def.waterTank, ...(imported.waterTank || {}) },
                });
              }}
              onNotify={notify}
            />
          )}

          {activeTab === 'radar' && <RadarPolarTab />}
        </main>
      </div>

      {/* Toast Feedback */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 max-w-sm bg-pounamu-950 text-white text-xs font-medium px-4 py-3 rounded-xl shadow-lg border border-pounamu-700 no-print"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
