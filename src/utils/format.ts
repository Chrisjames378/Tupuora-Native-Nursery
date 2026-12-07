import { NurseryWorkspaceState } from '../types/nursery';
import { MONTHS, WINZ_CAP } from '../data/defaults';

export function formatNZD(num: number): string {
  const val = Number(num) || 0;
  return '$' + val.toLocaleString('en-NZ', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function downloadBlob(content: string, mimeType: string, filename: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function buildContextSummary(state: NurseryWorkspaceState, activeMonthIdx: number) {
  const spend = state.budgetItems.reduce((a, b) => a + (Number(b.cost) || 0), 0);
  const salesTotal = state.sales.reduce((a, s) => a + (Number(s.qty) || 0) * (Number(s.unitPrice) || 0), 0);
  const mObj = MONTHS[activeMonthIdx] || MONTHS[new Date().getMonth()];
  const mNum = mObj.idx + 1;
  const activeSeedSpecies = state.species.filter((s) => s.seedMonths.includes(mNum)).map((s) => s.common);
  const activeCutSpecies = state.species.filter((s) => s.cutMonths.includes(mNum)).map((s) => s.common);
  const readyBatches = state.batches.filter((b) => b.startedDaysAgo >= b.daysToReady).map((b) => `${b.code} (${b.species})`);

  return {
    businessName: state.business.businessName,
    location: state.business.location,
    winzCapNZD: WINZ_CAP,
    winzAllocatedNZD: spend,
    winzRemainingNZD: WINZ_CAP - spend,
    weeklyDrawingsTargetNZD: state.business.weeklyDrawings,
    loggedWeeklyDraws: state.winzDraws,
    currentNZMonth: mObj.name,
    activeSeedHarvestSpecies: activeSeedSpecies,
    activeCuttingSpecies: activeCutSpecies,
    liveBatchCount: state.batches.length,
    potUpReadyBatches: readyBatches,
    stockLinesCount: state.stock.length,
    totalStockUnits: state.stock.reduce((a, s) => a + s.qty, 0),
    wormCastingsLitres: state.wormFarm.castingsLitres,
    activeWormBins: state.wormFarm.activeBins,
    rainwaterTankPct: Math.round(
      ((Number(state.waterTank.currentLitres) || 0) / Math.max(1, Number(state.waterTank.capacityLitres) || 1)) * 100
    ),
    grossSalesNZD: salesTotal,
    salesCount: state.sales.length,
    openChannelOps: state.channelOps.filter((o) => !o.done).map((o) => `${o.channel}: ${o.title}`),
    naturalIpmLogsCount: state.naturalIpmLogs.length,
    ecoPermitsCount: state.ecoPermits.length,
    tenders: state.tenders,
  };
}
