import React, { useState } from 'react';
import { NurseryWorkspaceState } from '../types/nursery';
import { downloadBlob, formatNZD } from '../utils/format';

interface IntegrationsTabProps {
  state: NurseryWorkspaceState;
  onImportState: (imported: NurseryWorkspaceState) => void;
  onNotify: (msg: string) => void;
}

export const IntegrationsTab: React.FC<IntegrationsTabProps> = ({
  state,
  onImportState,
  onNotify,
}) => {
  const [paypalHandle, setPaypalHandle] = useState('tupuoranursery');
  const [paypalAmt, setPaypalAmt] = useState('85.00');
  const [invoiceNote, setInvoiceNote] = useState('Eco-sourced Aotearoa NZ native plants. Payment due within 7 days (or 20th of month for Council POs).');

  function exportJson() {
    downloadBlob(
      JSON.stringify(state, null, 2),
      'application/json',
      'tupuora-native-nursery-backup.json'
    );
    onNotify('JSON backup downloaded.');
  }

  function importJson(ev: React.ChangeEvent<HTMLInputElement>) {
    const file = ev.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const parsed = JSON.parse(String(e.target?.result || ''));
        if (!parsed || typeof parsed !== 'object' || !parsed.business) {
          throw new Error('Invalid workspace structure');
        }
        onImportState(parsed as NurseryWorkspaceState);
        onNotify('JSON backup restored cleanly.');
      } catch {
        onNotify('Invalid JSON backup file.');
      }
    };
    reader.readAsText(file);
  }

  function exportCsv(kind: 'sales' | 'budget' | 'stock') {
    let rows: (string | number)[][] = [];
    let filename = 'export.csv';
    if (kind === 'sales') {
      filename = 'nursery-sales.csv';
      rows = [['Date', 'Customer', 'Item', 'Qty', 'UnitPriceNZD', 'Channel', 'TotalNZD']];
      state.sales.forEach((s) => {
        rows.push([
          s.date,
          s.customer,
          s.item,
          s.qty,
          s.unitPrice.toFixed(2),
          s.channel,
          (s.qty * s.unitPrice).toFixed(2),
        ]);
      });
    } else if (kind === 'budget') {
      filename = 'winz-10k-proposal.csv';
      rows = [['Item', 'Category', 'CostNZD', 'Essential']];
      state.budgetItems.forEach((b) => {
        rows.push([b.item, b.category, b.cost.toFixed(2), b.essential ? 'Yes' : 'No']);
      });
    } else {
      filename = 'nursery-stock.csv';
      rows = [['Species', 'Grade', 'Stage', 'Qty', 'Reserved', 'UnitPriceNZD']];
      state.stock.forEach((st) => {
        rows.push([st.species, st.grade, st.stage, st.qty, st.reserved, st.price.toFixed(2)]);
      });
    }

    const csv = rows
      .map((r) => r.map((c) => `"${String(c ?? '').replace(/"/g, '""')}"`).join(','))
      .join('\n');
    downloadBlob(csv, 'text/csv;charset=utf-8;', filename);
    onNotify(`Exported ${filename}`);
  }

  async function copyPaypalLink() {
    const cleanHandle = paypalHandle.trim().replace(/^@/, '') || 'tupuoranursery';
    const amt = Math.max(0.01, Number(paypalAmt) || 0).toFixed(2);
    const link = `https://www.paypal.com/paypalme/${encodeURIComponent(cleanHandle)}/${amt}NZD`;
    try {
      await navigator.clipboard.writeText(link);
      onNotify('Copied PayPal link: ' + link);
    } catch {
      onNotify('PayPal link generated: ' + link);
    }
  }

  const latestSales = state.sales.slice(0, 5);
  const subtotal = latestSales.reduce((acc, s) => acc + s.qty * s.unitPrice, 0);

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-stone-200 p-6 space-y-6">
        <div className="border-b border-stone-100 pb-4">
          <p className="text-xs font-medium text-pounamu-700">
            Data Portability, Payments &amp; Customer Billing
          </p>
          <h2 className="text-xl font-bold text-stone-900 mt-0.5">
            Integrations, Backup &amp; Export Hub
          </h2>
          <p className="text-xs text-stone-500 mt-1">
            Export JSON backups, CSV spreadsheets for WINZ or accounting, generate PayPal NZD links, or print customer quotes and invoices.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-xs">
          <div className="p-4 rounded-lg border border-stone-200 bg-stone-50/70 space-y-3">
            <div className="font-bold text-stone-900">Full JSON State Backup &amp; Restore</div>
            <p className="text-stone-600 leading-relaxed">
              Download a complete snapshot of your WINZ plan, batches, stock, sales, pricing, IPM logs, and photo portfolio.
            </p>
            <div className="flex flex-wrap gap-2 pt-1 no-print">
              <button
                type="button"
                onClick={exportJson}
                className="px-3.5 py-2 rounded-lg bg-pounamu-800 hover:bg-pounamu-900 text-white font-semibold cursor-pointer"
              >
                Download JSON
              </button>
              <label className="px-3.5 py-2 rounded-lg bg-white hover:bg-stone-100 text-stone-800 font-semibold border border-stone-300 cursor-pointer">
                Import JSON
                <input type="file" accept="application/json" onChange={importJson} className="hidden" />
              </label>
            </div>
          </div>

          <div className="p-4 rounded-lg border border-stone-200 bg-stone-50/70 space-y-3">
            <div className="font-bold text-stone-900">CSV Exports (Sales, WINZ &amp; Stock)</div>
            <p className="text-stone-600 leading-relaxed">
              Open clean CSV files in Excel or Google Sheets for WINZ Case Manager reviews or end-of-month IRD bookkeeping.
            </p>
            <div className="flex flex-wrap gap-2 pt-1 no-print">
              <button
                type="button"
                onClick={() => exportCsv('sales')}
                className="px-3 py-2 rounded-lg bg-pounamu-800 hover:bg-pounamu-900 text-white font-semibold cursor-pointer"
              >
                Sales CSV
              </button>
              <button
                type="button"
                onClick={() => exportCsv('budget')}
                className="px-3 py-2 rounded-lg bg-pounamu-800 hover:bg-pounamu-900 text-white font-semibold cursor-pointer"
              >
                WINZ $10k CSV
              </button>
              <button
                type="button"
                onClick={() => exportCsv('stock')}
                className="px-3 py-2 rounded-lg bg-pounamu-800 hover:bg-pounamu-900 text-white font-semibold cursor-pointer"
              >
                Stock CSV
              </button>
            </div>
          </div>

          <div className="p-4 rounded-lg border border-stone-200 bg-stone-50/70 space-y-3">
            <div className="font-bold text-stone-900">PayPal.Me NZD Payment Link</div>
            <p className="text-stone-600 leading-relaxed">
              Generate an instant NZD PayPal link for Trade Me, gate buyers, or weekend market pre-orders.
            </p>
            <div className="flex gap-2 no-print">
              <input
                type="text"
                value={paypalHandle}
                onChange={(e) => setPaypalHandle(e.target.value)}
                placeholder="PayPal.Me handle"
                className="flex-1 rounded-lg border border-stone-300 bg-white px-2.5 py-2 text-xs"
              />
              <input
                type="number"
                step="0.01"
                min={1}
                value={paypalAmt}
                onChange={(e) => setPaypalAmt(e.target.value)}
                className="w-24 rounded-lg border border-stone-300 bg-white px-2.5 py-2 text-xs font-mono tabular-nums"
              />
            </div>
            <button
              type="button"
              onClick={copyPaypalLink}
              className="px-3.5 py-2 rounded-lg bg-kowhai-600 hover:bg-kowhai-700 text-white font-semibold cursor-pointer no-print"
            >
              Copy PayPal Link
            </button>
          </div>
        </div>

        {/* Printable Customer Quote / Tax Invoice */}
        <div className="rounded-xl border border-stone-300 bg-white p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 pb-4">
            <div>
              <p className="text-xs font-medium text-pounamu-700">Customer Quote / Tax Invoice</p>
              <h3 className="text-lg font-bold text-stone-900 mt-0.5">
                {state.business.businessName || 'Tupuora Native Nursery'}
              </h3>
              <p className="text-xs text-stone-500">
                {state.business.location} · Issued {new Date().toLocaleDateString('en-NZ')}
              </p>
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              className="no-print px-4 py-2 rounded-lg bg-pounamu-800 hover:bg-pounamu-900 text-white text-xs font-semibold cursor-pointer"
            >
              Print Quote / Invoice
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-stone-200 text-stone-500">
                  <th className="py-2 pr-3">Customer</th>
                  <th className="py-2 px-3">Description</th>
                  <th className="py-2 px-3 text-right font-mono">Qty</th>
                  <th className="py-2 px-3 text-right font-mono">Unit</th>
                  <th className="py-2 pl-3 text-right font-mono">Line Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {latestSales.map((s) => (
                  <tr key={s.id}>
                    <td className="py-2 pr-3 font-medium text-stone-900">{s.customer}</td>
                    <td className="py-2 px-3 text-stone-700">{s.item}</td>
                    <td className="py-2 px-3 text-right font-mono tabular-nums">{s.qty}</td>
                    <td className="py-2 px-3 text-right font-mono tabular-nums">{formatNZD(s.unitPrice)}</td>
                    <td className="py-2 pl-3 text-right font-mono tabular-nums font-bold text-stone-900">
                      {formatNZD(s.qty * s.unitPrice)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-stone-200 pt-3 text-xs">
            <input
              type="text"
              value={invoiceNote}
              onChange={(e) => setInvoiceNote(e.target.value)}
              className="flex-1 min-w-64 rounded-lg border border-stone-200 px-3 py-1.5 text-xs text-stone-600"
            />
            <div className="text-right font-mono tabular-nums font-bold text-base text-pounamu-950">
              Recent Line Subtotal: {formatNZD(subtotal)} NZD
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
