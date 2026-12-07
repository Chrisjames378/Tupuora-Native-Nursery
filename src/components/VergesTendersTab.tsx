import React, { useState } from 'react';
import { NativeSpecies, SurvivalCheck, TenderItem } from '../types/nursery';
import { formatNZD } from '../utils/format';

interface VergesTendersTabProps {
  species: NativeSpecies[];
  survivalChecks: SurvivalCheck[];
  tenders: TenderItem[];
  onConvertVergeToSale: (payload: {
    client: string;
    area: number;
    plants: number;
    mulchM3: number;
    total: number;
  }) => void;
  onOpenInvoicePreview: () => void;
  onAddSurvivalCheck: (site: string, survivalPct: number, note: string) => void;
  onAddTender: (org: string, value: number) => void;
  onCycleTenderStatus: (id: string) => void;
}

export const VergesTendersTab: React.FC<VergesTendersTabProps> = ({
  species,
  survivalChecks,
  tenders,
  onConvertVergeToSale,
  onOpenInvoicePreview,
  onAddSurvivalCheck,
  onAddTender,
  onCycleTenderStatus,
}) => {
  const [len, setLen] = useState(18);
  const [wid, setWid] = useState(1.5);
  const [density, setDensity] = useState(2);
  const [clientName, setClientName] = useState('Auckland Council / Road Berm Job');

  const [svSite, setSvSite] = useState('');
  const [svRate, setSvRate] = useState('94');
  const [svNote, setSvNote] = useState('30-day check');

  const [tnOrg, setTnOrg] = useState('');
  const [tnVal, setTnVal] = useState('1250');

  const area = Math.max(0.5, len) * Math.max(0.4, wid);
  const plants = Math.max(1, Math.round(area * density));
  const mulchM3 = Number((area * 0.05).toFixed(2));
  const plantCost = plants * 8.0;
  const mulchCost = mulchM3 * 65.0;
  const totalQuote = Number((plantCost + mulchCost).toFixed(2));

  const vergeSpecies = species.filter((s) => s.verge).map((s) => s.common);

  function submitSurvival(e: React.FormEvent) {
    e.preventDefault();
    if (!svSite.trim()) return;
    onAddSurvivalCheck(svSite.trim(), Number(svRate) || 0, svNote.trim() || 'Logged via Nursery OS');
    setSvSite('');
  }

  function submitTender(e: React.FormEvent) {
    e.preventDefault();
    if (!tnOrg.trim()) return;
    onAddTender(tnOrg.trim(), Number(tnVal) || 0);
    setTnOrg('');
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-stone-200 p-6 space-y-6">
        <div className="border-b border-stone-100 pb-4">
          <p className="text-xs font-medium text-pounamu-700">
            Street Berm, Council &amp; Roadside Planting · Sightline &lt;600mm Compliance
          </p>
          <h2 className="text-xl font-bold text-stone-900 mt-0.5">
            Native Road Verge Planner &amp; Quote Calculator
          </h2>
          <p className="text-xs text-stone-500 mt-1">
            Calculate native plant quantities, sightline-safe species under 600 mm near driveways and corners, and arborist mulch volume.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label htmlFor="verge-len" className="block text-xs font-semibold text-stone-700 mb-1">
                  Verge Length (m)
                </label>
                <input
                  id="verge-len"
                  type="number"
                  min={1}
                  max={500}
                  step="0.5"
                  value={len}
                  onChange={(e) => setLen(Number(e.target.value) || 1)}
                  className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm font-mono tabular-nums font-bold"
                />
              </div>
              <div>
                <label htmlFor="verge-wid" className="block text-xs font-semibold text-stone-700 mb-1">
                  Verge Width (m)
                </label>
                <input
                  id="verge-wid"
                  type="number"
                  min={0.4}
                  max={20}
                  step="0.2"
                  value={wid}
                  onChange={(e) => setWid(Number(e.target.value) || 0.4)}
                  className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm font-mono tabular-nums font-bold"
                />
              </div>
              <div>
                <label htmlFor="verge-density" className="block text-xs font-semibold text-stone-700 mb-1">
                  Spacing Density
                </label>
                <select
                  id="verge-density"
                  value={density}
                  onChange={(e) => setDensity(Number(e.target.value))}
                  className="w-full rounded-lg border border-stone-300 px-2.5 py-2 text-sm font-medium"
                >
                  <option value={2.5}>2.5 plants / m² (Tight cover)</option>
                  <option value={2}>2.0 plants / m² (Standard verge)</option>
                  <option value={1.5}>1.5 plants / m² (Open spacing)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-3 border-y border-stone-100">
              <div>
                <div className="text-xs text-stone-500 font-medium">Total Verge Area</div>
                <div className="text-2xl font-bold font-mono tabular-nums text-stone-900 mt-0.5">
                  {area.toFixed(1)} m²
                </div>
                <div className="text-xs font-semibold text-pounamu-700 mt-0.5 font-mono tabular-nums">
                  {plants} native plants recommended ({density}/m²)
                </div>
              </div>
              <div>
                <div className="text-xs text-stone-500 font-medium">Estimated Package Quote</div>
                <div className="text-2xl font-bold font-mono tabular-nums text-kowhai-700 mt-0.5">
                  {formatNZD(totalQuote)}
                </div>
                <div className="text-xs text-stone-600 mt-0.5 font-mono tabular-nums">
                  Plants {formatNZD(plantCost)} + {mulchM3} m³ mulch ({formatNZD(mulchCost)})
                </div>
              </div>
            </div>

            {/* SVG Sightline Clearance Cross-Section Diagram */}
            <div className="rounded-lg bg-stone-50 border border-stone-200 p-4 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-stone-900">
                  Road Verge Sightline &amp; Services Cross-Section
                </span>
                <span className="font-mono text-stone-600">Max canopy &lt;600 mm near driveways</span>
              </div>
              <svg viewBox="0 0 600 110" className="w-full h-24" role="img" aria-label="Road verge planting cross-section showing carriageway, berm under 600mm, and footpath">
                <rect x="0" y="75" width="160" height="30" fill="#374151" />
                <text x="80" y="94" fill="#f9fafb" fontSize="11" textAnchor="middle" fontFamily="monospace">Road / Kerb</text>
                <rect x="160" y="75" width="260" height="30" fill="#78350f" opacity="0.25" />
                <line x1="160" y1="42" x2="420" y2="42" stroke="#d97706" strokeDasharray="5 4" strokeWidth="1.5" />
                <text x="290" y="34" fill="#92400e" fontSize="10" textAnchor="middle" fontFamily="monospace">600 mm sightline limit</text>
                <circle cx="220" cy="64" r="11" fill="#0f6856" />
                <circle cx="265" cy="61" r="13" fill="#117a65" />
                <circle cx="315" cy="63" r="12" fill="#0d5345" />
                <circle cx="365" cy="65" r="10" fill="#0f6856" />
                <text x="290" y="94" fill="#1c1917" fontSize="11" textAnchor="middle" fontFamily="monospace">Mulched Native Berm ({wid.toFixed(1)} m)</text>
                <rect x="420" y="75" width="180" height="30" fill="#d6d3d1" />
                <text x="510" y="94" fill="#1c1917" fontSize="11" textAnchor="middle" fontFamily="monospace">Footpath</text>
              </svg>
              <p className="text-xs text-stone-600">
                Recommended Verge Species: <strong className="text-stone-900">{vergeSpecies.slice(0, 6).join(', ')}</strong>. Check BeforeUDig utility lines prior to trenching.
              </p>
            </div>
          </div>

          {/* Quote Action Panel */}
          <div className="bg-pounamu-950 text-white rounded-xl p-6 flex flex-col justify-between space-y-5">
            <div className="space-y-2.5">
              <p className="text-xs font-medium text-pounamu-200">Client &amp; Council Quote Builder</p>
              <h3 className="text-lg font-bold">Convert Verge Plan to Sale</h3>
              <p className="text-xs text-pounamu-100/80 leading-relaxed">
                Push this verge package straight into your Sales Ledger or open a printable customer quote/invoice.
              </p>
              <div className="pt-2">
                <label htmlFor="verge-client" className="block text-xs font-medium text-pounamu-200 mb-1.5">
                  Client / Council / Berm Name
                </label>
                <input
                  id="verge-client"
                  type="text"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  className="w-full rounded-lg bg-pounamu-900 border border-pounamu-700 px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-kowhai-500"
                />
              </div>
            </div>
            <div className="space-y-2.5 no-print">
              <button
                type="button"
                onClick={() =>
                  onConvertVergeToSale({
                    client: clientName.trim() || 'Road Verge Client',
                    area,
                    plants,
                    mulchM3,
                    total: totalQuote,
                  })
                }
                className="w-full bg-kowhai-500 hover:bg-kowhai-600 text-stone-950 font-bold py-2.5 px-4 rounded-lg text-xs transition-colors cursor-pointer"
              >
                Add Verge Quote to Sales Ledger
              </button>
              <button
                type="button"
                onClick={onOpenInvoicePreview}
                className="w-full bg-pounamu-800 hover:bg-pounamu-700 text-white font-semibold py-2.5 px-4 rounded-lg text-xs border border-pounamu-600 transition-colors cursor-pointer"
              >
                Open Printable Quote / Invoice
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Survival Checks & Tenders */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-stone-200 p-6 space-y-4">
          <div>
            <h3 className="text-base font-bold text-stone-900">30 / 90-Day Planting Survival Check-Ins</h3>
            <p className="text-xs text-stone-500">Prove post-planting establishment rates to councils and landowners.</p>
          </div>
          <form onSubmit={submitSurvival} className="grid grid-cols-1 sm:grid-cols-4 gap-2 no-print">
            <input
              type="text"
              required
              value={svSite}
              onChange={(e) => setSvSite(e.target.value)}
              placeholder="Site / Berm Name"
              className="sm:col-span-2 rounded-lg border border-stone-300 px-3 py-2 text-xs"
            />
            <input
              type="number"
              min={0}
              max={100}
              required
              value={svRate}
              onChange={(e) => setSvRate(e.target.value)}
              placeholder="Survival %"
              className="rounded-lg border border-stone-300 px-3 py-2 text-xs font-mono tabular-nums"
            />
            <button
              type="submit"
              className="bg-pounamu-800 hover:bg-pounamu-900 text-white font-semibold px-3 py-2 rounded-lg text-xs cursor-pointer"
            >
              Log Check
            </button>
            <input
              type="text"
              value={svNote}
              onChange={(e) => setSvNote(e.target.value)}
              placeholder="Check notes (30-day / 90-day)"
              className="sm:col-span-4 rounded-lg border border-stone-300 px-3 py-2 text-xs"
            />
          </form>
          <div className="divide-y divide-stone-100">
            {survivalChecks.map((s) => (
              <div key={s.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                <div>
                  <div className="font-semibold text-stone-900">{s.site}</div>
                  <div className="text-[11px] text-stone-500">{s.note}</div>
                </div>
                <span className="font-mono tabular-nums font-bold text-pounamu-800 shrink-0">
                  {s.survivalPct}% survival
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-stone-200 p-6 space-y-4">
          <div>
            <h3 className="text-base font-bold text-stone-900">Council &amp; Restoration Tenders / Quotes</h3>
            <p className="text-xs text-stone-500">Click any tender status to advance it from Quoted to Awarded.</p>
          </div>
          <form onSubmit={submitTender} className="grid grid-cols-1 sm:grid-cols-4 gap-2 no-print">
            <input
              type="text"
              required
              value={tnOrg}
              onChange={(e) => setTnOrg(e.target.value)}
              placeholder="Organisation / Council"
              className="sm:col-span-2 rounded-lg border border-stone-300 px-3 py-2 text-xs"
            />
            <input
              type="number"
              min={0}
              step={10}
              required
              value={tnVal}
              onChange={(e) => setTnVal(e.target.value)}
              placeholder="Value ($)"
              className="rounded-lg border border-stone-300 px-3 py-2 text-xs font-mono tabular-nums"
            />
            <button
              type="submit"
              className="bg-pounamu-800 hover:bg-pounamu-900 text-white font-semibold px-3 py-2 rounded-lg text-xs cursor-pointer"
            >
              Add Tender
            </button>
          </form>
          <div className="divide-y divide-stone-100">
            {tenders.map((t) => (
              <div key={t.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                <div>
                  <div className="font-semibold text-stone-900">{t.org}</div>
                  <button
                    type="button"
                    onClick={() => onCycleTenderStatus(t.id)}
                    className="text-[11px] font-semibold text-pounamu-700 hover:underline cursor-pointer"
                  >
                    Status: {t.status} (cycle)
                  </button>
                </div>
                <span className="font-mono tabular-nums font-bold text-kowhai-700 shrink-0">
                  {formatNZD(t.value)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
