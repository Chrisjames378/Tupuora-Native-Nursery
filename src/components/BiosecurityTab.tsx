import React, { useState } from 'react';
import { EcoPermit, NaturalIpmLog } from '../types/nursery';

interface BiosecurityTabProps {
  naturalIpmLogs: NaturalIpmLog[];
  ecoPermits: EcoPermit[];
  onAddIpmLog: (log: Omit<NaturalIpmLog, 'id' | 'date'>) => void;
  onAddEcoPermit: (permit: Omit<EcoPermit, 'id'>) => void;
}

export const BiosecurityTab: React.FC<BiosecurityTabProps> = ({
  naturalIpmLogs,
  ecoPermits,
  onAddIpmLog,
  onAddEcoPermit,
}) => {
  const [target, setTarget] = useState('');
  const [remedy, setRemedy] = useState('Aerated Worm Tea (1:10 Drench / 1:20 Foliar)');
  const [reason, setReason] = useState('');

  const [site, setSite] = useState('');
  const [owner, setOwner] = useState('');
  const [species, setSpecies] = useState('');

  function submitIpm(e: React.FormEvent) {
    e.preventDefault();
    if (!target.trim() || !reason.trim()) return;
    onAddIpmLog({
      target: target.trim(),
      remedy,
      reason: reason.trim(),
    });
    setTarget('');
    setReason('');
  }

  function submitPermit(e: React.FormEvent) {
    e.preventDefault();
    if (!site.trim() || !owner.trim()) return;
    onAddEcoPermit({
      site: site.trim(),
      owner: owner.trim(),
      species: species.trim() || 'Mixed NZ Natives',
    });
    setSite('');
    setOwner('');
    setSpecies('');
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-stone-200 p-6 space-y-6">
        <div className="border-b border-stone-100 pb-4">
          <p className="text-xs font-medium text-pounamu-700">
            100% Natural Plant Health &amp; Aotearoa NZ Biosecurity
          </p>
          <h2 className="text-xl font-bold text-stone-900 mt-0.5">
            Natural Insecticide &amp; Fungicide (IPM) &amp; Eco-Permit Hub
          </h2>
          <p className="text-xs text-stone-500 mt-1">
            Strictly natural botanical, biological, and cultural plant care — zero synthetic insecticides or synthetic fungicides — paired with Kauri Dieback and Myrtle Rust hygiene.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Natural IPM Log */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-stone-900">
              100% Natural Insecticide &amp; Fungicide Spray / Drench Log
            </h3>
            <form onSubmit={submitIpm} className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 no-print">
              <input
                type="text"
                required
                value={target}
                onChange={(e) => setTarget(e.target.value)}
                placeholder="Target Batch / Bench (e.g. Mānuka PB2)"
                className="rounded-lg border border-stone-300 px-3 py-2 text-xs"
              />
              <select
                value={remedy}
                onChange={(e) => setRemedy(e.target.value)}
                className="rounded-lg border border-stone-300 bg-white px-2.5 py-2 text-xs"
              >
                <option value="Aerated Worm Tea (1:10 Drench / 1:20 Foliar)">
                  Aerated Worm Tea (1:10 / 1:20)
                </option>
                <option value="Pure Castile / Potassium Soap Spray (Natural Insecticide)">
                  Pure Castile / Potassium Soap
                </option>
                <option value="Garlic & Chilli Botanical Extract (Natural Pest Repellent)">
                  Garlic &amp; Chilli Botanical Extract
                </option>
                <option value="Horsetail (Equisetum) Silica Tea (Natural Fungicide)">
                  Horsetail Silica Tea (Fungicide)
                </option>
                <option value="Chamomile / Baking-Soda Mild Mildew Wash">
                  Chamomile / Mild Mildew Wash
                </option>
              </select>
              <input
                type="text"
                required
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Pest / Fungus Target (e.g. scale, aphids, powdery mildew)"
                className="sm:col-span-2 rounded-lg border border-stone-300 px-3 py-2 text-xs"
              />
              <button
                type="submit"
                className="sm:col-span-2 bg-pounamu-800 hover:bg-pounamu-900 text-white font-semibold py-2 px-4 rounded-lg text-xs cursor-pointer"
              >
                Log Natural Application
              </button>
            </form>

            <div className="divide-y divide-stone-100 border border-stone-200 rounded-lg max-h-60 overflow-y-auto">
              {naturalIpmLogs.map((x) => (
                <div key={x.id} className="px-3.5 py-2.5 bg-white text-xs space-y-0.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-stone-900">{x.remedy}</span>
                    <span className="font-mono text-[11px] text-stone-500">{x.date}</span>
                  </div>
                  <div className="text-[11px] text-stone-600">
                    Target: <strong className="text-stone-800">{x.target}</strong> · {x.reason}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Eco-Sourcing Permissions */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-stone-900">
              Eco-Sourcing Permission &amp; Landowner Register
            </h3>
            <form onSubmit={submitPermit} className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 no-print">
              <input
                type="text"
                required
                value={site}
                onChange={(e) => setSite(e.target.value)}
                placeholder="Site / Ecological District (e.g. Hunua / Pukekohe)"
                className="rounded-lg border border-stone-300 px-3 py-2 text-xs"
              />
              <input
                type="text"
                required
                value={owner}
                onChange={(e) => setOwner(e.target.value)}
                placeholder="Landowner / Council / DOC Ref"
                className="rounded-lg border border-stone-300 px-3 py-2 text-xs"
              />
              <input
                type="text"
                required
                value={species}
                onChange={(e) => setSpecies(e.target.value)}
                placeholder="Approved Species (e.g. Kānuka, Rengarenga)"
                className="sm:col-span-2 rounded-lg border border-stone-300 px-3 py-2 text-xs"
              />
              <button
                type="submit"
                className="sm:col-span-2 bg-pounamu-800 hover:bg-pounamu-900 text-white font-semibold py-2 px-4 rounded-lg text-xs cursor-pointer"
              >
                Save Eco-Source Permission
              </button>
            </form>

            <div className="divide-y divide-stone-100 border border-stone-200 rounded-lg max-h-60 overflow-y-auto">
              {ecoPermits.map((p) => (
                <div key={p.id} className="px-3.5 py-2.5 bg-white text-xs space-y-0.5">
                  <div className="font-bold text-stone-900">{p.site}</div>
                  <div className="text-[11px] text-stone-600">
                    {p.owner} · Species: {p.species}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
