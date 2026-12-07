import React, { useState } from 'react';
import {
  ChannelOp,
  PortfolioPhoto,
  PriceRule,
  SaleRecord,
  SalesChannel,
} from '../types/nursery';
import { formatNZD } from '../utils/format';
import { Trash2, Check, Sprout } from 'lucide-react';

interface SalesPortfolioTabProps {
  sales: SaleRecord[];
  channelOps: ChannelOp[];
  priceMatrix: PriceRule[];
  portfolio: PortfolioPhoto[];
  onAddSale: (sale: Omit<SaleRecord, 'id'>) => void;
  onDeleteSale: (id: string) => void;
  onAddChannelOp: (op: Omit<ChannelOp, 'id' | 'done'>) => void;
  onToggleChannelOp: (id: string) => void;
  onDeleteChannelOp: (id: string) => void;
  onAddPriceRule: (rule: Omit<PriceRule, 'id'>) => void;
  onDeletePriceRule: (id: string) => void;
  onAddPhoto: (photo: Omit<PortfolioPhoto, 'id' | 'date'>) => void;
  onDeletePhoto: (id: string) => void;
  onNotify: (msg: string) => void;
}

const CHANNELS: SalesChannel[] = [
  'Weekend Market',
  'Online / Trade Me',
  'Passing Trade',
  'Other Business',
  'Auckland Council',
  'Road Verge',
];

export const SalesPortfolioTab: React.FC<SalesPortfolioTabProps> = ({
  sales,
  channelOps,
  priceMatrix,
  portfolio,
  onAddSale,
  onDeleteSale,
  onAddChannelOp,
  onToggleChannelOp,
  onDeleteChannelOp,
  onAddPriceRule,
  onDeletePriceRule,
  onAddPhoto,
  onDeletePhoto,
  onNotify,
}) => {
  const [chopFilter, setChopFilter] = useState<'ALL' | SalesChannel>('ALL');
  const [chopChannel, setChopChannel] = useState<SalesChannel>('Weekend Market');
  const [chopTitle, setChopTitle] = useState('');
  const [chopAmt, setChopAmt] = useState('150');
  const [chopNotes, setChopNotes] = useState('');

  const [priceFilter, setPriceFilter] = useState('ALL');
  const [prType, setPrType] = useState('Native Tree / Shrub');
  const [prPot, setPrPot] = useState('PB3 (1.5L)');
  const [prRetail, setPrRetail] = useState('8.50');
  const [prTrade, setPrTrade] = useState('6.80');

  const [saleCustomer, setSaleCustomer] = useState('');
  const [saleItem, setSaleItem] = useState('');
  const [saleQty, setSaleQty] = useState('10');
  const [salePrice, setSalePrice] = useState('8.50');
  const [saleChannel, setSaleChannel] = useState<SalesChannel>('Weekend Market');

  const [photoTitle, setPhotoTitle] = useState('');
  const [photoTag, setPhotoTag] = useState('Seed & Cuttings');
  const [photoCaption, setPhotoCaption] = useState('');
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const totalsByChannel: Record<SalesChannel, number> = {
    'Weekend Market': 0,
    'Online / Trade Me': 0,
    'Passing Trade': 0,
    'Other Business': 0,
    'Auckland Council': 0,
    'Road Verge': 0,
  };
  let grandTotal = 0;
  sales.forEach((s) => {
    const line = (Number(s.qty) || 0) * (Number(s.unitPrice) || 0);
    grandTotal += line;
    totalsByChannel[s.channel] = (totalsByChannel[s.channel] || 0) + line;
  });

  const filteredOps = channelOps.filter((o) => chopFilter === 'ALL' || o.channel === chopFilter);
  const filteredPrices = priceMatrix.filter((r) => priceFilter === 'ALL' || r.plantType === priceFilter);

  function submitChannelOp(e: React.FormEvent) {
    e.preventDefault();
    if (!chopTitle.trim()) return;
    onAddChannelOp({
      channel: chopChannel,
      title: chopTitle.trim(),
      amount: Number(chopAmt) || 0,
      notes: chopNotes.trim(),
    });
    setChopTitle('');
    setChopNotes('');
  }

  function submitPrice(e: React.FormEvent) {
    e.preventDefault();
    onAddPriceRule({
      plantType: prType,
      potSize: prPot,
      retail: Number(prRetail) || 0,
      trade: Number(prTrade) || 0,
    });
  }

  function submitSale(e: React.FormEvent) {
    e.preventDefault();
    if (!saleCustomer.trim() || !saleItem.trim()) return;
    onAddSale({
      date: new Date().toISOString().slice(0, 10),
      customer: saleCustomer.trim(),
      item: saleItem.trim(),
      qty: Number(saleQty) || 1,
      unitPrice: Number(salePrice) || 0,
      channel: saleChannel,
    });
    setSaleCustomer('');
    setSaleItem('');
    setSaleQty('10');
  }

  function usePriceInSale(plantType: string, potSize: string, price: number) {
    setSaleItem(`${plantType} (${potSize})`);
    setSalePrice(price.toFixed(2));
    onNotify(`Pre-filled ${potSize} ${plantType} at ${formatNZD(price)}`);
  }

  function handlePhotoUpload(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fileInput = form.querySelector('input[type="file"]') as HTMLInputElement | null;
    const file = fileInput?.files?.[0];
    if (!file || !photoTitle.trim()) return;

    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxW = 720;
        const scale = Math.min(1, maxW / img.width);
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.72);
        onAddPhoto({
          title: photoTitle.trim(),
          tag: photoTag,
          caption: photoCaption.trim(),
          dataUrl,
        });
        setPhotoTitle('');
        setPhotoCaption('');
        if (fileInput) fileInput.value = '';
      };
      img.src = String(ev.target?.result || '');
    };
    reader.readAsDataURL(file);
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Left Column: Sales Ledger, Channels & Pricing Matrix */}
        <div className="bg-white rounded-xl border border-stone-200 p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-100 pb-4">
            <div>
              <p className="text-xs font-medium text-pounamu-700">Revenue &amp; Multi-Channel Operations</p>
              <h2 className="text-lg font-bold text-stone-900 mt-0.5">
                Sales Ledger (Market, Trade Me, Gate, Business &amp; Council)
              </h2>
            </div>
            <div className="font-mono tabular-nums text-lg font-bold text-pounamu-900">
              {formatNZD(grandTotal)}
            </div>
          </div>

          {/* 6-Channel Revenue Bars */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {CHANNELS.map((ch) => {
              const amt = totalsByChannel[ch] || 0;
              const share = grandTotal > 0 ? Math.round((amt / grandTotal) * 100) : 0;
              return (
                <div key={ch} className="p-3 rounded-lg bg-stone-50 border border-stone-200 space-y-1.5">
                  <div className="text-[11px] font-semibold text-stone-600 truncate">{ch}</div>
                  <div className="font-mono tabular-nums text-sm font-bold text-stone-900">
                    {formatNZD(amt)}
                  </div>
                  <div className="w-full h-1 rounded-full bg-stone-200 overflow-hidden">
                    <div className="h-full bg-pounamu-600" style={{ width: `${share}%` }} />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Channel Ops Planner */}
          <div className="border-t border-stone-100 pt-5 space-y-3 no-print">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-stone-900">
                Channel Ops: Market Float, Trade Me &amp; Council POs
              </h3>
              <select
                value={chopFilter}
                onChange={(e) => setChopFilter(e.target.value as 'ALL' | SalesChannel)}
                className="rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-medium"
              >
                <option value="ALL">All Channels</option>
                {CHANNELS.map((ch) => (
                  <option key={ch} value={ch}>{ch}</option>
                ))}
              </select>
            </div>
            <form onSubmit={submitChannelOp} className="grid grid-cols-1 sm:grid-cols-4 gap-2">
              <select
                value={chopChannel}
                onChange={(e) => setChopChannel(e.target.value as SalesChannel)}
                className="rounded-lg border border-stone-300 bg-white px-2.5 py-2 text-xs"
              >
                {CHANNELS.map((ch) => (
                  <option key={ch} value={ch}>{ch}</option>
                ))}
              </select>
              <input
                type="text"
                required
                value={chopTitle}
                onChange={(e) => setChopTitle(e.target.value)}
                placeholder="Task / Listing / PO"
                className="sm:col-span-2 rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs"
              />
              <input
                type="number"
                step="0.01"
                min={0}
                value={chopAmt}
                onChange={(e) => setChopAmt(e.target.value)}
                placeholder="Float / PO ($)"
                className="rounded-lg border border-stone-300 bg-white px-2.5 py-2 text-xs font-mono tabular-nums"
              />
              <input
                type="text"
                value={chopNotes}
                onChange={(e) => setChopNotes(e.target.value)}
                placeholder="Trays / Courier / Gate / Council Notes"
                className="sm:col-span-3 rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs"
              />
              <button
                type="submit"
                className="bg-pounamu-800 hover:bg-pounamu-900 text-white font-semibold py-2 px-3 rounded-lg text-xs cursor-pointer"
              >
                Save Op
              </button>
            </form>
            <div className="divide-y divide-stone-100 border border-stone-200 rounded-lg max-h-44 overflow-y-auto">
              {filteredOps.map((op) => (
                <div key={op.id} className="flex items-center justify-between gap-2 px-3 py-2.5 bg-white text-xs">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <button
                      type="button"
                      onClick={() => onToggleChannelOp(op.id)}
                      className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center shrink-0 cursor-pointer ${
                        op.done ? 'bg-pounamu-700 border-pounamu-700 text-white' : 'bg-white border-stone-300'
                      }`}
                      aria-label={`Toggle ${op.title}`}
                    >
                      {op.done && <Check className="w-3 h-3" />}
                    </button>
                    <div className="min-w-0">
                      <div className={`font-semibold truncate ${op.done ? 'line-through text-stone-400' : 'text-stone-900'}`}>
                        {op.title}
                      </div>
                      <div className="text-[11px] text-stone-500 truncate">
                        {op.channel} · {op.notes}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-mono tabular-nums font-bold text-stone-800">{formatNZD(op.amount)}</span>
                    <button
                      type="button"
                      onClick={() => onDeleteChannelOp(op.id)}
                      className="text-stone-400 hover:text-red-600 cursor-pointer"
                      aria-label={`Delete ${op.title}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Pot Size & Plant/Veg Pricing Matrix */}
          <div className="border-t border-stone-100 pt-5 space-y-3 no-print">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-stone-900">Pot Size &amp; Plant / Veg Pricing Matrix</h3>
                <p className="text-[11px] text-stone-500">Click Retail or Trade to pre-fill the sale entry form below.</p>
              </div>
              <select
                value={priceFilter}
                onChange={(e) => setPriceFilter(e.target.value)}
                className="rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-medium"
              >
                <option value="ALL">All Types</option>
                <option value="Native Tree / Shrub">Native Tree / Shrub</option>
                <option value="Native Sedge / Grass">Native Sedge / Grass</option>
                <option value="Verge / Groundcover">Verge / Groundcover</option>
                <option value="Vegetable / Herb">Vegetable / Herb</option>
              </select>
            </div>
            <form onSubmit={submitPrice} className="grid grid-cols-1 sm:grid-cols-5 gap-2">
              <select value={prType} onChange={(e) => setPrType(e.target.value)} className="rounded-lg border border-stone-300 bg-white px-2 py-2 text-xs">
                <option value="Native Tree / Shrub">Native Tree / Shrub</option>
                <option value="Native Sedge / Grass">Native Sedge / Grass</option>
                <option value="Verge / Groundcover">Verge / Groundcover</option>
                <option value="Vegetable / Herb">Vegetable / Herb</option>
              </select>
              <select value={prPot} onChange={(e) => setPrPot(e.target.value)} className="rounded-lg border border-stone-300 bg-white px-2 py-2 text-xs">
                <option value="T28 Tube">T28 Tube</option>
                <option value="PB2 (0.5L)">PB2 (0.5L)</option>
                <option value="PB3 (1.5L)">PB3 (1.5L)</option>
                <option value="PB5 (3L)">PB5 (3L)</option>
              </select>
              <input type="number" step="0.1" min={0} value={prRetail} onChange={(e) => setPrRetail(e.target.value)} placeholder="Retail ($)" className="rounded-lg border border-stone-300 px-2.5 py-2 text-xs font-mono tabular-nums" />
              <input type="number" step="0.1" min={0} value={prTrade} onChange={(e) => setPrTrade(e.target.value)} placeholder="Trade ($)" className="rounded-lg border border-stone-300 px-2.5 py-2 text-xs font-mono tabular-nums" />
              <button type="submit" className="bg-pounamu-800 hover:bg-pounamu-900 text-white font-semibold py-2 px-3 rounded-lg text-xs cursor-pointer">
                Add Price
              </button>
            </form>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto">
              {filteredPrices.map((r) => (
                <div key={r.id} className="bg-stone-50 p-2.5 rounded-lg border border-stone-200 flex items-center justify-between gap-2 text-xs">
                  <div className="min-w-0">
                    <div className="font-semibold text-stone-900 truncate">
                      {r.potSize} · <span className="text-pounamu-700">{r.plantType}</span>
                    </div>
                    <div className="text-[11px] font-mono tabular-nums text-stone-600 mt-0.5">
                      Retail {formatNZD(r.retail)} · Trade {formatNZD(r.trade)}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => usePriceInSale(r.plantType, r.potSize, r.retail)}
                      className="px-2 py-1 rounded bg-white border border-stone-300 hover:bg-pounamu-50 text-stone-800 font-semibold text-[11px] cursor-pointer"
                    >
                      Retail
                    </button>
                    <button
                      type="button"
                      onClick={() => usePriceInSale(r.plantType, r.potSize, r.trade)}
                      className="px-2 py-1 rounded bg-white border border-stone-300 hover:bg-amber-50 text-kowhai-700 font-semibold text-[11px] cursor-pointer"
                    >
                      Trade
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeletePriceRule(r.id)}
                      className="text-stone-400 hover:text-red-600 p-0.5 cursor-pointer"
                      aria-label={`Remove ${r.potSize}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Record Sale Form */}
          <form onSubmit={submitSale} className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 border-t border-stone-100 pt-5 no-print">
            <input
              type="text"
              required
              value={saleCustomer}
              onChange={(e) => setSaleCustomer(e.target.value)}
              placeholder="Buyer / Market / Council"
              className="rounded-lg border border-stone-300 px-3 py-2 text-xs"
            />
            <input
              type="text"
              required
              value={saleItem}
              onChange={(e) => setSaleItem(e.target.value)}
              placeholder="Item (e.g. 25x Mānuka PB3)"
              className="rounded-lg border border-stone-300 px-3 py-2 text-xs"
            />
            <input
              type="number"
              min={1}
              required
              value={saleQty}
              onChange={(e) => setSaleQty(e.target.value)}
              placeholder="Qty"
              className="rounded-lg border border-stone-300 px-3 py-2 text-xs font-mono tabular-nums"
            />
            <input
              type="number"
              min={0}
              step="0.01"
              required
              value={salePrice}
              onChange={(e) => setSalePrice(e.target.value)}
              placeholder="Unit Price ($)"
              className="rounded-lg border border-stone-300 px-3 py-2 text-xs font-mono tabular-nums"
            />
            <select
              value={saleChannel}
              onChange={(e) => setSaleChannel(e.target.value as SalesChannel)}
              className="sm:col-span-2 rounded-lg border border-stone-300 px-3 py-2 text-xs"
            >
              {CHANNELS.map((ch) => (
                <option key={ch} value={ch}>{ch}</option>
              ))}
            </select>
            <button
              type="submit"
              className="sm:col-span-2 bg-pounamu-800 hover:bg-pounamu-900 text-white font-semibold py-2 px-4 rounded-lg text-xs cursor-pointer"
            >
              Record Sale
            </button>
          </form>

          {/* Sales Table */}
          <div className="overflow-x-auto max-h-72 border border-stone-200 rounded-lg">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-stone-200 bg-stone-50 text-[11px] font-semibold text-stone-600">
                  <th className="py-2 px-3">Date</th>
                  <th className="py-2 px-2">Buyer &amp; Item</th>
                  <th className="py-2 px-2">Channel</th>
                  <th className="py-2 px-2 text-right">Total</th>
                  <th className="py-2 px-2 no-print"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {sales.map((s) => {
                  const line = (Number(s.qty) || 0) * (Number(s.unitPrice) || 0);
                  return (
                    <tr key={s.id} className="hover:bg-stone-50">
                      <td className="py-2.5 px-3 font-mono tabular-nums text-[11px] text-stone-500 whitespace-nowrap">
                        {s.date}
                      </td>
                      <td className="py-2.5 px-2">
                        <div className="font-semibold text-stone-900">{s.customer}</div>
                        <div className="text-[11px] text-stone-500">
                          {s.item} ({s.qty} × {formatNZD(s.unitPrice)})
                        </div>
                      </td>
                      <td className="py-2.5 px-2 text-[11px] font-medium text-pounamu-800 whitespace-nowrap">
                        {s.channel}
                      </td>
                      <td className="py-2.5 px-2 text-right font-mono tabular-nums font-bold text-stone-900 whitespace-nowrap">
                        {formatNZD(line)}
                      </td>
                      <td className="py-2.5 px-2 text-right no-print">
                        <button
                          type="button"
                          onClick={() => onDeleteSale(s.id)}
                          className="text-stone-400 hover:text-red-600 p-1 cursor-pointer"
                          aria-label={`Delete sale ${s.customer}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Column: Nursery Photo Portfolio */}
        <div className="bg-white rounded-xl border border-stone-200 p-6 space-y-5 h-fit">
          <div className="border-b border-stone-100 pb-4">
            <p className="text-xs font-medium text-kowhai-700">Visual Proof for WINZ &amp; Council Buyers</p>
            <h2 className="text-lg font-bold text-stone-900 mt-0.5">Nursery Photo Portfolio</h2>
            <p className="text-xs text-stone-500 mt-1">
              Document shadehouse trays, worm castings potting mix, road verges, and market lots.
            </p>
          </div>

          <form onSubmit={handlePhotoUpload} className="space-y-2.5 border-b border-stone-100 pb-5 no-print">
            <input
              type="text"
              required
              value={photoTitle}
              onChange={(e) => setPhotoTitle(e.target.value)}
              placeholder="Photo Title (e.g. Eco-sourced Kōwhai seed & PB3 trays)"
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-xs"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <select
                value={photoTag}
                onChange={(e) => setPhotoTag(e.target.value)}
                className="rounded-lg border border-stone-300 bg-white px-2.5 py-2 text-xs"
              >
                <option value="Seed & Cuttings">Seed &amp; Cuttings</option>
                <option value="Potting Mix & Worms">Potting Mix &amp; Worms</option>
                <option value="Road Verge">Road Verge</option>
                <option value="Sold & Market">Sold &amp; Market</option>
              </select>
              <input
                type="file"
                accept="image/*"
                required
                className="rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs file:mr-2 file:py-1 file:px-2 file:rounded file:border-0 file:text-xs file:font-semibold file:bg-pounamu-100 file:text-pounamu-900"
              />
            </div>
            <input
              type="text"
              value={photoCaption}
              onChange={(e) => setPhotoCaption(e.target.value)}
              placeholder="Caption, provenance or pot size note"
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-xs"
            />
            <button
              type="submit"
              className="w-full bg-kowhai-600 hover:bg-kowhai-700 text-white font-semibold py-2 px-4 rounded-lg text-xs cursor-pointer"
            >
              Add Photo to Portfolio
            </button>
          </form>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {portfolio.map((p) => (
              <div key={p.id} className="rounded-lg border border-stone-200 overflow-hidden bg-white flex flex-col">
                {brokenImages[p.id] ? (
                  <div className="w-full h-44 bg-pounamu-50 flex flex-col items-center justify-center gap-2 text-pounamu-800 p-4 text-center">
                    <Sprout className="w-7 h-7" />
                    <span className="text-xs font-semibold">{p.title}</span>
                  </div>
                ) : (
                  <img
                    src={p.dataUrl}
                    alt={p.title}
                    referrerPolicy="no-referrer"
                    onError={() => setBrokenImages((prev) => ({ ...prev, [p.id]: true }))}
                    className="w-full h-44 object-cover bg-stone-100"
                  />
                )}
                <div className="p-3.5 space-y-1.5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="text-[11px] text-stone-500">
                      <span className="font-semibold text-pounamu-700">{p.tag}</span> · <span className="font-mono">{p.date}</span>
                    </div>
                    <div className="font-bold text-xs text-stone-900 mt-1">{p.title}</div>
                    {p.caption && <div className="text-[11px] text-stone-600 mt-0.5 leading-relaxed">{p.caption}</div>}
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeletePhoto(p.id)}
                    className="self-end text-[11px] text-red-600 hover:text-red-800 font-semibold pt-2 cursor-pointer no-print"
                  >
                    Remove Photo
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
