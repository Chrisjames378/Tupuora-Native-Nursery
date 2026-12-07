export type TabId =
  | 'winz'
  | 'calendar'
  | 'batches'
  | 'mix'
  | 'verges'
  | 'sales'
  | 'biosecurity'
  | 'ai'
  | 'integrations'
  | 'radar';

export interface BusinessProfile {
  businessName: string;
  ownerName: string;
  location: string;
  weeklyDrawings: number;
  summary: string;
  productionModel: string;
  marketPlan: string;
}

export interface BudgetItem {
  id: string;
  item: string;
  category: string;
  cost: number;
  essential: boolean;
}

export interface ChecklistItem {
  id: string;
  text: string;
  done: boolean;
}

export interface WinzDraw {
  id: string;
  week: string;
  gross: number;
  draw: number;
}

export interface NativeSpecies {
  id: string;
  common: string;
  botanical: string;
  seedMonths: number[];
  cutMonths: number[];
  verge: boolean;
  notes: string;
}

export interface PropagationBatch {
  id: string;
  code: string;
  species: string;
  method: string;
  ecosource: string;
  count: number;
  daysToReady: number;
  startedDaysAgo: number;
}

export interface StockLine {
  id: string;
  species: string;
  grade: string;
  stage: 'Sale-Ready' | 'Hardening Off' | 'Propagating';
  qty: number;
  reserved: number;
  price: number;
}

export interface SeedLot {
  id: string;
  species: string;
  grams: number;
  germPct: number;
  strat: string;
}

export interface WormFarmState {
  castingsLitres: number;
  activeBins: number;
  weeklyScrapsKg: number;
  brewerLitres: number;
}

export interface CompostLog {
  id: string;
  pile: string;
  tempC: number;
  day: string;
}

export interface WaterTankState {
  capacityLitres: number;
  currentLitres: number;
  mistSchedule: string;
}

export interface SurvivalCheck {
  id: string;
  site: string;
  survivalPct: number;
  note: string;
}

export interface TenderItem {
  id: string;
  org: string;
  value: number;
  status: 'Quoted' | 'Shortlisted' | 'Awarded' | 'In Review';
}

export type SalesChannel =
  | 'Weekend Market'
  | 'Online / Trade Me'
  | 'Passing Trade'
  | 'Other Business'
  | 'Auckland Council'
  | 'Road Verge';

export interface SaleRecord {
  id: string;
  date: string;
  customer: string;
  item: string;
  qty: number;
  unitPrice: number;
  channel: SalesChannel;
}

export interface ChannelOp {
  id: string;
  channel: SalesChannel;
  title: string;
  amount: number;
  notes: string;
  done: boolean;
}

export interface PriceRule {
  id: string;
  plantType: string;
  potSize: string;
  retail: number;
  trade: number;
}

export interface PortfolioPhoto {
  id: string;
  title: string;
  tag: string;
  caption: string;
  dataUrl: string;
  date: string;
}

export interface NaturalIpmLog {
  id: string;
  target: string;
  remedy: string;
  reason: string;
  date: string;
}

export interface EcoPermit {
  id: string;
  site: string;
  owner: string;
  species: string;
}

export interface SwarmEvent {
  id: string;
  time: string;
  agent: string;
  msg: string;
  source?: 'local' | 'gemini';
}

export interface GeminiAgentAuditReport {
  agent: string;
  statusLabel: string;
  finding: string;
  nextAction: string;
}

export interface GeminiSwarmAudit {
  executiveHeadline: string;
  priorityActions: string[];
  agentReports: GeminiAgentAuditReport[];
  thoughts?: string[];
  interactionId?: string;
  ranAt?: string;
}

export interface NurseryWorkspaceState {
  business: BusinessProfile;
  budgetItems: BudgetItem[];
  checklist: ChecklistItem[];
  winzDraws: WinzDraw[];
  species: NativeSpecies[];
  batches: PropagationBatch[];
  stock: StockLine[];
  seedBank: SeedLot[];
  wormFarm: WormFarmState;
  compostLogs: CompostLog[];
  waterTank: WaterTankState;
  survivalChecks: SurvivalCheck[];
  tenders: TenderItem[];
  sales: SaleRecord[];
  channelOps: ChannelOp[];
  priceMatrix: PriceRule[];
  portfolio: PortfolioPhoto[];
  naturalIpmLogs: NaturalIpmLog[];
  ecoPermits: EcoPermit[];
  aiCycles: number;
  aiAutoRun: boolean;
  aiEvents: SwarmEvent[];
  lastGeminiAudit: GeminiSwarmAudit | null;
}
