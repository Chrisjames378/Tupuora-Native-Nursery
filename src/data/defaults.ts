import { NativeSpecies, NurseryWorkspaceState } from '../types/nursery';

export const WINZ_CAP = 10000;

export const MONTHS = [
  { idx: 0, short: 'Jan', name: 'January', tip: 'Summer seed ripening, mānuka/kānuka/sedge collection and misted semi-hardwood cuttings.' },
  { idx: 1, short: 'Feb', name: 'February', tip: 'Peak summer seed harvest and soft/semi-hardwood cuttings under shade and mist.' },
  { idx: 2, short: 'Mar', name: 'March', tip: 'Late-summer/early-autumn seed collection, potting-up summer clones and worm tea feeds.' },
  { idx: 3, short: 'Apr', name: 'April', tip: 'Autumn seed and berry collection, pre-winter hardening off and verge planting prep.' },
  { idx: 4, short: 'May', name: 'May', tip: 'Autumn/early-winter planting season kicks off; pot-up rooted clones and harden off.' },
  { idx: 5, short: 'Jun', name: 'June', tip: 'Winter dormant/semi-hardwood cuttings, PB3/PB5 planting and tank/frost care.' },
  { idx: 6, short: 'Jul', name: 'July', tip: 'Mid-winter hardwood/semi-hardwood cuttings, seed stratification and equipment prep.' },
  { idx: 7, short: 'Aug', name: 'August', tip: 'Late-winter planting rush, spring potting mix batching and worm bin boost.' },
  { idx: 8, short: 'Sep', name: 'September', tip: 'Spring growth flush: take fresh tip/semi-hardwood cuttings and prick out spring seedlings.' },
  { idx: 9, short: 'Oct', name: 'October', tip: 'Spring market/verge demand rises; feed with diluted aerated worm tea and monitor pests naturally.' },
  { idx: 10, short: 'Nov', name: 'November', tip: 'Early-summer seed ripening on sedges/shrubs and active cutting propagation.' },
  { idx: 11, short: 'Dec', name: 'December', tip: 'Peak summer seed and semi-hardwood cutting window; keep rainwater tanks and misting topped up.' },
];

export const DEFAULT_SPECIES: NativeSpecies[] = [
  { id: 'sp1', common: 'Mānuka (Kōhuka)', botanical: 'Leptospermum scoparium', seedMonths: [1, 2, 3, 11, 12], cutMonths: [1, 2, 9, 10, 11, 12], verge: true, notes: 'Dry capsules shed fine seed in warm months; semi-hardwood tips strike well under mist.' },
  { id: 'sp2', common: 'Kānuka', botanical: 'Kunzea robusta', seedMonths: [1, 2, 3, 12], cutMonths: [1, 2, 10, 11, 12], verge: false, notes: 'Fine capsule seed; keep mother plants healthy and use <600mm height only on wide verges.' },
  { id: 'sp3', common: 'Kōwhai', botanical: 'Sophora tetraptera', seedMonths: [1, 2, 11, 12], cutMonths: [1, 2, 9, 10], verge: false, notes: 'Nick or hot-water soak hard seed coat; semi-hardwood cuttings in summer.' },
  { id: 'sp4', common: 'Karamū', botanical: 'Coprosma robusta', seedMonths: [1, 2, 3, 4], cutMonths: [1, 2, 3, 8, 9, 10], verge: true, notes: 'Clean orange/red drupes and sow fresh; fast-rooting semi-hardwood cuttings.' },
  { id: 'sp5', common: 'Rengarenga Lily', botanical: 'Arthropodium cirratum', seedMonths: [1, 2, 3, 12], cutMonths: [3, 4, 5, 8, 9, 10], verge: true, notes: 'Classic low-growing NZ road verge and berm plant; propagate from seed or offset division.' },
  { id: 'sp6', common: 'Pūrei / Pukio Sedge', botanical: 'Carex secta / Carex virgata', seedMonths: [1, 2, 11, 12], cutMonths: [4, 5, 6, 7, 8, 9], verge: true, notes: 'Sow fresh seed or divide clumps in cool/damp months for tough verge and riparian cover.' },
  { id: 'sp7', common: 'Tī Kōuka (Cabbage Tree)', botanical: 'Cordyline australis', seedMonths: [1, 2, 3, 12], cutMonths: [1, 2, 3, 9, 10, 11], verge: false, notes: 'Clean white berries and sow; stem/tip cuttings root reliably in warm media.' },
  { id: 'sp8', common: 'Harakeke (NZ Flax)', botanical: 'Phormium tenax', seedMonths: [2, 3, 4], cutMonths: [3, 4, 5, 8, 9], verge: false, notes: 'Divide fans in autumn/early spring; use compact forms for smaller spaces.' },
  { id: 'sp9', common: 'Koromiko / Hebe', botanical: 'Veronica stricta', seedMonths: [1, 2, 3, 4], cutMonths: [1, 2, 3, 4, 9, 10, 11], verge: true, notes: 'Very easy semi-hardwood cuttings across most of the year; great roadside and bank cover.' },
  { id: 'sp10', common: 'Pōhutukawa', botanical: 'Metrosideros excelsa', seedMonths: [1, 2, 3, 12], cutMonths: [1, 2, 11, 12], verge: false, notes: 'Collect capsules before opening; use 100% natural IPM and Myrtle Rust vigilance.' },
  { id: 'sp11', common: 'Tōtara', botanical: 'Podocarpus totara', seedMonths: [1, 2, 3, 4], cutMonths: [5, 6, 7, 8], verge: false, notes: 'Remove fleshy receptacle and sow seed; winter/late-autumn semi-hardwood/hardwood cuttings.' },
  { id: 'sp12', common: 'Taupata (Mirror Bush)', botanical: 'Coprosma repens', seedMonths: [2, 3, 4, 5], cutMonths: [1, 2, 3, 4, 9, 10], verge: true, notes: 'Hardy coastal/verge shrub; prune/trim to keep compact and low near sightlines.' },
];

export function createDefaultState(): NurseryWorkspaceState {
  return {
    business: {
      businessName: 'Tupuora Native Nursery',
      ownerName: 'Aroha / Nursery Founder',
      location: 'Pukekohe / Franklin, South Auckland, NZ',
      weeklyDrawings: 450,
      summary:
        'Launching an eco-sourced Aotearoa NZ native plant nursery in Pukekohe with a WINZ Self-Employment Start-Up proposal up to $10,000 NZD. Combining seed collection, cutting propagation, custom compost + worm farm potting mix, and 100% natural plant care.',
      productionModel:
        'Seasonal seed harvesting and cutting propagation into T28/PB2/PB3/PB5 grades using homemade screened compost, worm castings, bark fines, and grit/fret, nourished with aerated worm tea and 100% natural botanical/biological IPM.',
      marketPlan:
        'Selling eco-sourced native plants, road verge packages, and worm farm products via weekend markets, Trade Me, passing gate trade, local businesses/landscapers, and Auckland Council / restoration tenders.',
    },
    budgetItems: [
      { id: 'b1', item: 'Shadehouse Hoop Frame & UV Shade Cloth', category: 'Propagation & Shade', cost: 2450, essential: true },
      { id: 'b2', item: 'Multi-Tier Worm Farm Bins, Castings & Tea Brewer', category: 'Potting Mix & Worm Farm', cost: 1350, essential: true },
      { id: 'b3', item: 'Screened Compost, Bark Fines, Pumice/Fret & Pots (T28/PB2/PB3)', category: 'Pots, Trays & Labels', cost: 2200, essential: true },
      { id: 'b4', item: 'Rainwater Tank Tap, Mist Timer, Pruners & Natural IPM Kit', category: 'Tools, Water & IPM', cost: 1650, essential: true },
      { id: 'b5', item: 'Weekend Market Gazebo, Verge Signage & Eco-Tags', category: 'Market, Verge & Admin', cost: 1150, essential: false },
    ],
    checklist: [
      { id: 'c1', text: 'Complete WINZ Self-Employment Business Plan & $10k quote breakdown', done: true },
      { id: 'c2', text: 'Set up dedicated business bank account & IRD / bookkeeping log', done: true },
      { id: 'c3', text: 'Confirm landowner / eco-sourcing permissions for seed & cuttings', done: true },
      { id: 'c4', text: 'Establish Kauri Dieback & Myrtle Rust footwear/tool hygiene station', done: false },
      { id: 'c5', text: 'Commission worm farm bins & thermophilic compost bay', done: false },
      { id: 'c6', text: 'Prepare 12-week & 20-week WINZ actual vs. forecast cash-flow check', done: false },
    ],
    winzDraws: [
      { id: 'wd1', week: 'Week 1', gross: 620, draw: 320 },
      { id: 'wd2', week: 'Week 2', gross: 940, draw: 450 },
      { id: 'wd3', week: 'Week 3', gross: 1180, draw: 450 },
    ],
    species: DEFAULT_SPECIES,
    batches: [
      { id: 'pb1', code: 'PUK-MAN-12A', species: 'Mānuka (Leptospermum scoparium)', method: 'Seed Tray', ecosource: 'Franklin / Hunua', count: 240, daysToReady: 45, startedDaysAgo: 28 },
      { id: 'pb2', code: 'PUK-KOR-12B', species: 'Koromiko (Veronica stricta)', method: 'Semi-Hardwood Cutting', ecosource: 'Pukekohe Berm', count: 150, daysToReady: 35, startedDaysAgo: 35 },
      { id: 'pb3', code: 'PUK-REN-12C', species: 'Rengarenga Lily (Arthropodium)', method: 'Division / Clone', ecosource: 'Waitākere / Franklin', count: 120, daysToReady: 30, startedDaysAgo: 18 },
    ],
    stock: [
      { id: 'st1', species: 'Mānuka (Kōhuka)', grade: 'PB3 (1.5L)', stage: 'Sale-Ready', qty: 140, reserved: 30, price: 9.5 },
      { id: 'st2', species: 'Rengarenga Lily', grade: 'PB2 (0.5L)', stage: 'Sale-Ready', qty: 180, reserved: 54, price: 6.5 },
      { id: 'st3', species: 'Pūrei Sedge (Carex secta)', grade: 'PB3 (1.5L)', stage: 'Hardening Off', qty: 95, reserved: 20, price: 8.0 },
    ],
    seedBank: [
      { id: 'sb1', species: 'Kōwhai (Sophora tetraptera)', grams: 220, germPct: 82, strat: 'Cool dry jar + hot-water soak before sowing' },
      { id: 'sb2', species: 'Karamū (Coprosma robusta)', grams: 140, germPct: 76, strat: 'Cleaned seed, cool damp stratification' },
    ],
    wormFarm: {
      castingsLitres: 95,
      activeBins: 4,
      weeklyScrapsKg: 14,
      brewerLitres: 20,
    },
    compostLogs: [
      { id: 'cmp1', pile: 'Bay A — Green Trim & Aged Bark', tempC: 61, day: 'Day 2 of 3' },
      { id: 'cmp2', pile: 'Bay B — Finished Screened Compost', tempC: 26, day: 'Cured & Ready' },
    ],
    waterTank: {
      capacityLitres: 10000,
      currentLitres: 7400,
      mistSchedule: 'Mist every 25 mins during warm propagation hours; deep soak PB3/PB5 every 48h',
    },
    survivalChecks: [
      { id: 'sv1', site: 'Pukekohe East Road Verge', survivalPct: 95, note: '30-day check: strong root establishment' },
      { id: 'sv2', site: 'Franklin Lifestyle Block Shelter', survivalPct: 91, note: '90-day check: low mortality with worm tea drench' },
    ],
    tenders: [
      { id: 'tn1', org: 'Auckland Council Berm & Verge Package', value: 1480, status: 'Quoted' },
      { id: 'tn2', org: 'Waikato / Franklin Stream & Verge Group', value: 2100, status: 'Shortlisted' },
    ],
    sales: [
      { id: 's1', date: '2026-11-21', customer: 'Pukekohe Weekend Market', item: '28x Mānuka & Karamū (PB3)', qty: 28, unitPrice: 9.5, channel: 'Weekend Market' },
      { id: 's2', date: '2026-11-25', customer: 'Trade Me Buyer #4491', item: '15x Rengarenga & Pūrei (PB2)', qty: 15, unitPrice: 6.5, channel: 'Online / Trade Me' },
      { id: 's3', date: '2026-11-29', customer: 'Passing Trade Gate Buyer', item: '2x Worm Castings 10L + Koromiko', qty: 2, unitPrice: 38.0, channel: 'Passing Trade' },
      { id: 's4', date: '2026-12-03', customer: 'South Auckland Landscapes Ltd', item: '60x PB3 Verge Natives', qty: 60, unitPrice: 7.5, channel: 'Other Business' },
      { id: 's5', date: '2026-12-06', customer: 'Auckland Council Berm Contract', item: 'Road Verge Native & Mulch Lot', qty: 1, unitPrice: 680.0, channel: 'Auckland Council' },
    ],
    channelOps: [
      { id: 'co1', channel: 'Weekend Market', title: 'Saturday Market Float ($150) & 35x PB3 Trays', amount: 150, notes: 'Float coins/notes, gazebo weights & unsold stock return log', done: false },
      { id: 'co2', channel: 'Online / Trade Me', title: 'Trade Me Listings + Courier Moisture-Wrap Pack', amount: 85, notes: 'Damp moss/collar wrap & box pack for live plant dispatch', done: false },
      { id: 'co3', channel: 'Passing Trade', title: 'Gate A-Frame Sign & 3-for-$25 Hardy Verge Pack', amount: 25, notes: 'Keep sightlines clear & stock 10L worm castings bags', done: false },
      { id: 'co4', channel: 'Other Business', title: 'Landscaper Trade Price Sheet & 14-Day Terms', amount: 450, notes: 'Confirm pot grades & delivery schedule with local contractors', done: false },
      { id: 'co5', channel: 'Auckland Council', title: 'Auckland Council Berm PO & Eco-Source Provenance', amount: 680, notes: 'Verify <600mm sightline rule & 20th-of-month invoice terms', done: false },
    ],
    priceMatrix: [
      { id: 'pm1', plantType: 'Native Tree / Shrub', potSize: 'T28 Tube', retail: 4.5, trade: 3.4 },
      { id: 'pm2', plantType: 'Native Tree / Shrub', potSize: 'PB2 (0.5L)', retail: 6.5, trade: 5.0 },
      { id: 'pm3', plantType: 'Native Tree / Shrub', potSize: 'PB3 (1.5L)', retail: 9.5, trade: 7.5 },
      { id: 'pm4', plantType: 'Native Tree / Shrub', potSize: 'PB5 (3L)', retail: 14.5, trade: 11.5 },
      { id: 'pm5', plantType: 'Native Sedge / Grass', potSize: 'PB2 (0.5L)', retail: 5.5, trade: 4.2 },
      { id: 'pm6', plantType: 'Native Sedge / Grass', potSize: 'PB3 (1.5L)', retail: 8.0, trade: 6.2 },
      { id: 'pm7', plantType: 'Verge / Groundcover', potSize: 'PB2 (0.5L)', retail: 6.0, trade: 4.6 },
      { id: 'pm8', plantType: 'Verge / Groundcover', potSize: 'PB3 (1.5L)', retail: 8.5, trade: 6.8 },
      { id: 'pm9', plantType: 'Vegetable / Herb', potSize: 'T28 Tube', retail: 2.5, trade: 1.8 },
      { id: 'pm10', plantType: 'Vegetable / Herb', potSize: 'PB2 (0.5L)', retail: 4.5, trade: 3.2 },
      { id: 'pm11', plantType: 'Vegetable / Herb', potSize: 'PB3 (1.5L)', retail: 6.5, trade: 4.8 },
    ],
    portfolio: [
      {
        id: 'ph_seed_1',
        title: 'Pukekohe Shadehouse PB2/PB3 Bench',
        tag: 'Seed & Cuttings',
        caption: 'Eco-sourced Mānuka, Kōwhai, and Koromiko hardening off on raised mesh benches.',
        dataUrl: '/src/assets/images/native_nursery_shadehouse_1796653256825.jpg',
        date: '06/12/2026',
      },
      {
        id: 'ph_mix_2',
        title: 'Custom Low-P Native Mix & Worm Castings',
        tag: 'Potting Mix & Worms',
        caption: '25% screened compost, 15% worm castings, 40% bark fines, 20% pumice grit/fret.',
        dataUrl: '/src/assets/images/worm_castings_mix_1796653258033.jpg',
        date: '05/12/2026',
      },
      {
        id: 'ph_verge_3',
        title: 'Sightline-Safe Road Verge Berm Planting',
        tag: 'Road Verge',
        caption: 'Rengarenga, Carex sedges & compact Hebe (<600mm) in mulched roadside berm.',
        dataUrl: '/src/assets/images/verge_native_planting_1796653258198.jpg',
        date: '04/12/2026',
      },
    ],
    naturalIpmLogs: [
      { id: 'ipm1', target: 'Mānuka & Karamū Bench 1', remedy: 'Aerated Worm Tea (1:10 Drench / 1:20 Foliar)', reason: 'Root & leaf vigour + natural microbial shield', date: '2026-12-05' },
      { id: 'ipm2', target: 'Koromiko Cutting Tray', remedy: 'Pure Castile / Potassium Soap Spray (Natural Insecticide)', reason: 'Soft-bodied aphid/scale control without synthetic sprays', date: '2026-12-06' },
    ],
    ecoPermits: [
      { id: 'perm1', site: 'Franklin / Hunua Margin (Eco-Sourced)', owner: 'Approved Landowner & Eco-Ref #FK-104', species: 'Mānuka, Karamū, Rengarenga, Pūrei' },
    ],
    aiCycles: 12,
    aiAutoRun: true,
    aiEvents: [
      { id: 'ev1', time: '06:00', agent: 'WINZ Budget Guardian', msg: 'Start-up proposal items audited against $10,000 NZD cap ($8,800 allocated, $1,200 buffer).', source: 'local' },
      { id: 'ev2', time: '06:05', agent: 'Seasonal Propagation Agent', msg: 'Southern Hemisphere seed & cutting calendar synced to current month.', source: 'local' },
      { id: 'ev3', time: '06:10', agent: 'Worm & Substrate Agent', msg: '95 L worm castings ready; 25/15/40/20 low-P native mix & 1:10/1:20 worm tea ratios verified.', source: 'local' },
      { id: 'ev4', time: '06:15', agent: 'Channel & Radar Agent', msg: 'Market, Trade Me, Passing Trade, Business & Auckland Council channels reconciled.', source: 'local' },
    ],
    lastGeminiAudit: null,
  };
}
