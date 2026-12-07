import React, { useState } from 'react';
import { GeminiSwarmAudit, NurseryWorkspaceState } from '../types/nursery';
import { MONTHS, WINZ_CAP } from '../data/defaults';
import { buildContextSummary, formatNZD } from '../utils/format';
import { Send, RefreshCw, Sparkles, Pause, Play, ChevronDown, ChevronRight } from 'lucide-react';

interface SwarmTabProps {
  state: NurseryWorkspaceState;
  activeMonthIdx: number;
  onRunLocalCycle: () => void;
  onToggleAutoRun: () => void;
  onSaveAudit: (audit: GeminiSwarmAudit) => void;
  onAppendEvent: (agent: string, msg: string, source: 'local' | 'gemini') => void;
}

interface ChatTurn {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  thoughts?: string[];
  interactionId?: string;
}

export const SwarmTab: React.FC<SwarmTabProps> = ({
  state,
  activeMonthIdx,
  onRunLocalCycle,
  onToggleAutoRun,
  onSaveAudit,
  onAppendEvent,
}) => {
  const [query, setQuery] = useState('');
  const [chatHistory, setChatHistory] = useState<ChatTurn[]>([]);
  const [lastInteractionId, setLastInteractionId] = useState<string | null>(null);
  const [asking, setAsking] = useState(false);
  const [askError, setAskError] = useState<string | null>(null);

  const [auditing, setAuditing] = useState(false);
  const [auditError, setAuditError] = useState<string | null>(null);
  const [showThoughts, setShowThoughts] = useState<Record<string, boolean>>({});

  const spend = state.budgetItems.reduce((a, b) => a + (Number(b.cost) || 0), 0);
  const rem = WINZ_CAP - spend;
  const mObj = MONTHS[activeMonthIdx] || MONTHS[0];
  const mNum = mObj.idx + 1;
  const seedCount = state.species.filter((s) => s.seedMonths.includes(mNum)).length;
  const cutCount = state.species.filter((s) => s.cutMonths.includes(mNum)).length;
  const salesTotal = state.sales.reduce((a, s) => a + (Number(s.qty) || 0) * (Number(s.unitPrice) || 0), 0);
  const openOps = state.channelOps.filter((o) => !o.done).length;
  const tankPct = Math.round(
    ((Number(state.waterTank.currentLitres) || 0) / Math.max(1, Number(state.waterTank.capacityLitres) || 1)) * 100
  );

  const localReports = [
    {
      agent: 'WINZ $10k & Drawings Agent',
      statusLabel: spend > WINZ_CAP ? 'Over Cap' : 'Within Cap',
      finding: `${formatNZD(spend)} allocated (${formatNZD(rem)} left under $10k cap). Target draw: ${formatNZD(state.business.weeklyDrawings)}/wk.`,
      nextAction: spend > WINZ_CAP ? 'Trim non-essential items below $10,000.' : 'Keep quotes & receipts paired for Case Manager review.',
    },
    {
      agent: 'Seed & Cutting Window Agent',
      statusLabel: mObj.short,
      finding: `${mObj.name}: ${seedCount} native seed species & ${cutCount} cutting/clone windows active across ${state.batches.length} live batches.`,
      nextAction: mObj.tip,
    },
    {
      agent: 'Worm Farm & Substrate Agent',
      statusLabel: `${state.wormFarm.castingsLitres} L Ready`,
      finding: `${state.wormFarm.castingsLitres} L castings across ${state.wormFarm.activeBins} bins; rainwater tank at ${tankPct}%; 25/15/40/20 low-P mix.`,
      nextAction: `Brew ${state.wormFarm.brewerLitres} L aerated tea for 1:10 transplant drenches.`,
    },
    {
      agent: 'Natural IPM & Eco-Permit Agent',
      statusLabel: '100% Natural',
      finding: `${state.naturalIpmLogs.length} botanical/worm-tea logs & ${state.ecoPermits.length} eco-sourcing permissions verified.`,
      nextAction: 'Maintain Kauri Dieback footwear hygiene & zero synthetic sprays.',
    },
    {
      agent: 'Channel & Pricing Agent',
      statusLabel: `${openOps} Open Ops`,
      finding: `${formatNZD(salesTotal)} sales across Market, Trade Me, Gate, Business & Council (${state.priceMatrix.length} pot/veg prices).`,
      nextAction: 'Review open market floats, Trade Me courier packs & Council POs.',
    },
    {
      agent: 'Radar & Polar Pass Agent',
      statusLabel: 'Synced',
      finding: 'RainViewer live precipitation radar & South-Pole polar satellite corridor over Aotearoa NZ synchronized.',
      nextAction: 'Check Radar & Polar Pass tab before misting or outdoor hardening-off.',
    },
  ];

  const displayedReports = state.lastGeminiAudit?.agentReports?.length
    ? state.lastGeminiAudit.agentReports
    : localReports;

  async function runGeminiAudit() {
    setAuditing(true);
    setAuditError(null);
    try {
      const contextSummary = buildContextSummary(state, activeMonthIdx);
      const res = await fetch('/api/swarm/audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contextSummary }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Gemini audit request failed.');
      }
      const audit: GeminiSwarmAudit = {
        ...data.audit,
        thoughts: data.thoughts || [],
        interactionId: data.interactionId,
        ranAt: new Date().toLocaleTimeString('en-NZ', { hour12: false }),
      };
      onSaveAudit(audit);
      onAppendEvent('Gemini 4 Hydrogen Swarm', audit.executiveHeadline, 'gemini');
    } catch (err) {
      setAuditError((err as Error).message || 'Unable to run Gemini 4 Hydrogen audit.');
    } finally {
      setAuditing(false);
    }
  }

  async function askSwarm(promptText?: string) {
    const q = (promptText ?? query).trim();
    if (!q || asking) return;
    if (!promptText) setQuery('');

    setAsking(true);
    setAskError(null);
    const userTurn: ChatTurn = { id: 'u_' + Date.now(), role: 'user', text: q };
    setChatHistory((prev) => [...prev, userTurn]);

    try {
      const contextSummary = buildContextSummary(state, activeMonthIdx);
      const res = await fetch('/api/swarm/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: q,
          contextSummary,
          previousInteractionId: lastInteractionId,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Swarm console query failed.');
      }
      if (data.id) setLastInteractionId(data.id);
      const assistantTurn: ChatTurn = {
        id: 'a_' + Date.now(),
        role: 'assistant',
        text: data.outputText || 'No text output returned.',
        thoughts: data.thoughts || [],
        interactionId: data.id,
      };
      setChatHistory((prev) => [...prev, assistantTurn]);
      onAppendEvent('Gemini 4 Hydrogen Console', `Answered: "${q.slice(0, 60)}"`, 'gemini');
    } catch (err) {
      setAskError((err as Error).message || 'Swarm API error.');
    } finally {
      setAsking(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="bg-pounamu-950 text-white rounded-xl border border-pounamu-800 p-6 space-y-6">
        {/* Header & Action Controls */}
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-pounamu-800 pb-5">
          <div>
            <p className="text-xs font-medium text-pounamu-200">
              Autonomous Hybrid Multi-Agent Core · Gemini 4 Hydrogen (High Reasoning)
            </p>
            <h2 className="text-xl font-bold mt-1">
              24/7 Hybrid AI Nursery &amp; WINZ Operations Swarm
            </h2>
            <p className="text-xs text-pounamu-100/80 mt-1 max-w-2xl leading-relaxed">
              Combines continuous local deterministic guardrails with server-side Gemini 4 Hydrogen Interactions across WINZ $10k compliance, seed/cutting windows, worm tea, verges, sales channels, and radar telemetry.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 no-print">
            <button
              type="button"
              onClick={runGeminiAudit}
              disabled={auditing}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-kowhai-500 hover:bg-kowhai-600 disabled:opacity-60 text-stone-950 text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              {auditing ? 'Running Gemini 4 Audit...' : 'Run Gemini 4 Audit'}
            </button>
            <button
              type="button"
              onClick={onRunLocalCycle}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-pounamu-800 hover:bg-pounamu-700 text-white text-xs font-semibold border border-pounamu-600 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Local Sync
            </button>
            <button
              type="button"
              onClick={onToggleAutoRun}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-pounamu-900 hover:bg-pounamu-800 text-pounamu-100 text-xs font-semibold border border-pounamu-700 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {state.aiAutoRun ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {state.aiAutoRun ? 'Pause 24/7 Loop' : 'Resume 24/7 Loop'}
            </button>
          </div>
        </div>

        {auditError && (
          <div className="rounded-lg bg-red-950/70 border border-red-500/50 p-3.5 text-xs text-red-100">
            Gemini 4 Audit error: {auditError}
          </div>
        )}

        {/* Latest Gemini 4 Audit Summary Banner */}
        {state.lastGeminiAudit && (
          <div className="rounded-lg bg-pounamu-900 border border-pounamu-700 p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-sm font-bold text-white">
                {state.lastGeminiAudit.executiveHeadline}
              </div>
              <span className="text-[11px] font-mono text-pounamu-200">
                Gemini 4 Hydrogen · Audited {state.lastGeminiAudit.ranAt}
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2 pt-1">
              {state.lastGeminiAudit.priorityActions.map((act, i) => (
                <div key={i} className="text-xs text-pounamu-100 bg-pounamu-950/70 rounded-md px-3 py-2 border border-pounamu-800">
                  <span className="font-mono font-bold text-kowhai-500 mr-1.5">0{i + 1}.</span>
                  {act}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 6 Specialist Agent Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {displayedReports.map((r) => (
            <div key={r.agent} className="rounded-lg bg-pounamu-900/90 border border-pounamu-700 p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-white">{r.agent}</span>
                <span className="text-[11px] font-mono text-emerald-300 shrink-0">{r.statusLabel}</span>
              </div>
              <p className="text-xs text-pounamu-100/90 leading-relaxed">{r.finding}</p>
              <p className="text-[11px] text-pounamu-200/80 pt-1 border-t border-pounamu-800">
                Next: {r.nextAction}
              </p>
            </div>
          ))}
        </div>

        {/* Multi-Turn Interactive Gemini 4 Hydrogen Console */}
        <div className="rounded-lg bg-pounamu-900/70 border border-pounamu-700 p-5 space-y-4 no-print">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-white">
                Gemini 4 Hydrogen Interactive Swarm Console
              </h3>
              <p className="text-xs text-pounamu-200/80">
                Multi-turn reasoning connected to live nursery inventory, WINZ $10k cap, and seasonal calendar.
              </p>
            </div>
            {lastInteractionId && (
              <button
                type="button"
                onClick={() => {
                  setLastInteractionId(null);
                  setChatHistory([]);
                }}
                className="text-xs text-pounamu-200 hover:text-white underline cursor-pointer"
              >
                New Conversation
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              'Check my WINZ $10k budget cap, weekly drawings, and mid-project readiness',
              'What NZ native seeds and cuttings should I prioritise this month?',
              'Review my worm farm, 25/15/40/20 potting mix, and 100% natural IPM plan',
              'Recommend pricing and channel strategy for Market, Trade Me & Auckland Council',
            ].map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => askSwarm(prompt)}
                disabled={asking}
                className="px-3 py-1.5 rounded-md bg-pounamu-800 hover:bg-pounamu-700 text-xs text-pounamu-100 border border-pounamu-700 transition-colors cursor-pointer text-left"
              >
                {prompt}
              </button>
            ))}
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') askSwarm();
              }}
              placeholder="Ask the Gemini 4 Hydrogen Swarm anything about your nursery or WINZ plan..."
              className="flex-1 rounded-lg bg-pounamu-950 border border-pounamu-700 px-3.5 py-2.5 text-xs text-white placeholder-pounamu-300/60 focus:outline-none focus:ring-2 focus:ring-kowhai-500"
            />
            <button
              type="button"
              onClick={() => askSwarm()}
              disabled={asking || !query.trim()}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-kowhai-500 hover:bg-kowhai-600 disabled:opacity-50 text-stone-950 text-xs font-bold cursor-pointer whitespace-nowrap shrink-0"
            >
              <Send className="w-3.5 h-3.5" />
              {asking ? 'Thinking...' : 'Ask Swarm'}
            </button>
          </div>

          {askError && (
            <div className="rounded-lg bg-red-950/70 border border-red-500/50 p-3 text-xs text-red-100">
              {askError}
            </div>
          )}

          {chatHistory.length > 0 && (
            <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
              {chatHistory.map((turn) => (
                <div
                  key={turn.id}
                  className={`rounded-lg p-3.5 text-xs leading-relaxed ${
                    turn.role === 'user'
                      ? 'bg-pounamu-800/70 border border-pounamu-700 text-white ml-8'
                      : 'bg-pounamu-950 border border-pounamu-800 text-pounamu-100 mr-4'
                  }`}
                >
                  <div className="text-[11px] font-semibold text-pounamu-300 mb-1">
                    {turn.role === 'user' ? 'Operator' : 'Gemini 4 Hydrogen Swarm'}
                  </div>
                  <div className="whitespace-pre-wrap">{turn.text}</div>
                  {turn.thoughts && turn.thoughts.length > 0 && (
                    <div className="mt-2.5 pt-2 border-t border-pounamu-800">
                      <button
                        type="button"
                        onClick={() =>
                          setShowThoughts((prev) => ({ ...prev, [turn.id]: !prev[turn.id] }))
                        }
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-pounamu-300 hover:text-white cursor-pointer"
                      >
                        {showThoughts[turn.id] ? (
                          <ChevronDown className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronRight className="w-3.5 h-3.5" />
                        )}
                        Reasoning Proof-of-Work ({turn.thoughts.length} step{turn.thoughts.length > 1 ? 's' : ''})
                      </button>
                      {showThoughts[turn.id] && (
                        <div className="mt-2 space-y-1.5 text-[11px] font-mono text-pounamu-200/80 bg-pounamu-900/60 rounded p-2.5">
                          {turn.thoughts.map((t, i) => (
                            <div key={i}>{t}</div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Live Autonomous Event Stream */}
        <div className="space-y-2">
          <h3 className="text-xs font-semibold text-pounamu-200">
            Autonomous Operations Event Stream (Cycle #{state.aiCycles})
          </h3>
          <div className="bg-pounamu-950 rounded-lg p-3.5 border border-pounamu-800 max-h-56 overflow-y-auto space-y-1.5 text-xs font-mono">
            {state.aiEvents.map((ev) => (
              <div key={ev.id} className="text-pounamu-100/90">
                <span className="text-emerald-400">[{ev.time}]</span>{' '}
                <strong className="text-white">{ev.agent}:</strong> {ev.msg}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
