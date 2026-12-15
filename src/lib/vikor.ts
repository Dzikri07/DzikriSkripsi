import type {
  AlternativeRecord,
  CombinationId,
  RegionRecord,
  WeightProfile,
} from '../types';

export type CriterionKey = 'C1' | 'C2' | 'C3' | 'C4' | 'C5';
export type CriterionType = 'cost' | 'benefit';

export interface CriterionMeta {
  key: CriterionKey;
  label: string;
  unit: string;
  type: CriterionType;
}

export const CRITERIA_META: CriterionMeta[] = [
  { key: 'C1', label: 'Biaya per tanaman', unit: 'Rp', type: 'cost' },
  { key: 'C2', label: 'Tinggi tanaman (28 HST)', unit: 'cm', type: 'benefit' },
  { key: 'C3', label: 'Jumlah daun (28 HST)', unit: 'helai', type: 'benefit' },
  { key: 'C4', label: 'Panjang akar (28 HST)', unit: 'cm', type: 'benefit' },
  { key: 'C5', label: 'Bobot basah bersih (28 HST)', unit: 'g', type: 'benefit' },
];

export interface VikorInputRow {
  id: string;
  label: string;
  values: Record<CriterionKey, number>;
}

export interface VikorRowResult {
  id: string;
  label: string;
  values: Record<CriterionKey, number>;
  weightedDistances: Record<CriterionKey, number>;
  S: number;
  R: number;
  Q: number;
  rankQ: number;
  rankS: number;
  rankR: number;
  inCompromiseSet: boolean;
}

export interface VikorExtrema {
  fStar: Record<CriterionKey, number>;
  fMinus: Record<CriterionKey, number>;
  sStar: number;
  sMinus: number;
  rStar: number;
  rMinus: number;
}

export interface VikorConditions {
  dq: number;
  qGap: number;
  acceptableAdvantage: boolean;
  acceptableStability: boolean;
  compromiseIds: string[];
  statusMessage: string;
}

export interface VikorResult {
  v: number;
  weights: Record<CriterionKey, number>;
  extrema: VikorExtrema;
  rows: VikorRowResult[];
  ranked: VikorRowResult[];
  conditions: VikorConditions;
}

/**
 * Menghitung ranking VIKOR secara murni tanpa ketergantungan UI.
 * C1 bertipe cost (semakin kecil semakin baik), C2-C5 bertipe benefit.
 */
export function computeVikor(
  items: VikorInputRow[],
  weights: Record<CriterionKey, number>,
  v = 0.5
): VikorResult {
  if (items.length === 0) {
    throw new Error('Minimal diperlukan 1 alternatif untuk perhitungan VIKOR.');
  }

  const keys: CriterionKey[] = ['C1', 'C2', 'C3', 'C4', 'C5'];
  const fStar = {} as Record<CriterionKey, number>;
  const fMinus = {} as Record<CriterionKey, number>;

  for (const meta of CRITERIA_META) {
    const vals = items.map((item) => item.values[meta.key]);
    const minVal = Math.min(...vals);
    const maxVal = Math.max(...vals);
    if (meta.type === 'cost') {
      fStar[meta.key] = minVal;
      fMinus[meta.key] = maxVal;
    } else {
      fStar[meta.key] = maxVal;
      fMinus[meta.key] = minVal;
    }
  }

  // Hitung jarak terbobot, S_i, dan R_i
  const interim = items.map((item) => {
    const weightedDistances = {} as Record<CriterionKey, number>;
    let sSum = 0;
    let rMax = 0;

    for (const key of keys) {
      const denom = fStar[key] - fMinus[key];
      const w = weights[key] ?? 0;
      // Tangani pembagi nol saat seluruh alternatif punya nilai sama
      const d = denom === 0 ? 0 : (w * (fStar[key] - item.values[key])) / denom;
      weightedDistances[key] = d;
      sSum += d;
      if (d > rMax) {
        rMax = d;
      }
    }

    return {
      id: item.id,
      label: item.label,
      values: item.values,
      weightedDistances,
      S: sSum,
      R: rMax,
    };
  });

  const sValues = interim.map((r) => r.S);
  const rValues = interim.map((r) => r.R);
  const sStar = Math.min(...sValues);
  const sMinus = Math.max(...sValues);
  const rStar = Math.min(...rValues);
  const rMinus = Math.max(...rValues);

  const sDenom = sMinus - sStar;
  const rDenom = rMinus - rStar;

  const withQ = interim.map((row) => {
    const sTerm = sDenom === 0 ? 0 : (row.S - sStar) / sDenom;
    const rTerm = rDenom === 0 ? 0 : (row.R - rStar) / rDenom;
    const Q = v * sTerm + (1 - v) * rTerm;
    return {
      ...row,
      Q,
    };
  });

  // Hitung peringkat S, R, dan Q (nilai terkecil = peringkat 1)
  const sortByS = [...withQ].sort((a, b) => a.S - b.S || a.id.localeCompare(b.id));
  const sortByR = [...withQ].sort((a, b) => a.R - b.R || a.id.localeCompare(b.id));
  const sortByQ = [...withQ].sort(
    (a, b) => a.Q - b.Q || a.S - b.S || a.R - b.R || a.id.localeCompare(b.id)
  );

  const rankSMap = new Map<string, number>();
  const rankRMap = new Map<string, number>();
  const rankQMap = new Map<string, number>();

  sortByS.forEach((r, idx) => rankSMap.set(r.id, idx + 1));
  sortByR.forEach((r, idx) => rankRMap.set(r.id, idx + 1));
  sortByQ.forEach((r, idx) => rankQMap.set(r.id, idx + 1));

  // Cek dua kondisi VIKOR
  const m = sortByQ.length;
  const dq = m > 1 ? 1 / (m - 1) : 0;
  const best = sortByQ[0];
  const second = sortByQ[1];
  const qGap = second ? second.Q - best.Q : 0;

  const acceptableAdvantage = m <= 1 ? true : qGap >= dq - 1e-12;
  const acceptableStability =
    best.S <= sStar + 1e-12 || best.R <= rStar + 1e-12;

  let compromiseIds: string[] = [best.id];
  let statusMessage =
    'Kedua syarat VIKOR terpenuhi: solusi tunggal terbaik ditemukan.';

  if (m > 1) {
    if (!acceptableAdvantage) {
      compromiseIds = sortByQ
        .filter((item) => item.Q - best.Q < dq - 1e-12)
        .map((item) => item.id);
      if (compromiseIds.length < 2 && second) {
        compromiseIds = [best.id, second.id];
      }
      statusMessage = `Acceptable advantage tidak terpenuhi (selisih Q = ${qGap.toFixed(
        4
      )} < DQ = ${dq.toFixed(4)}). Menampilkan himpunan solusi kompromi (${
        compromiseIds.length
      } alternatif).`;
    } else if (!acceptableStability) {
      compromiseIds = [best.id, second.id];
      statusMessage =
        'Acceptable stability tidak terpenuhi (peringkat 1 Q bukan terbaik di S maupun R). Solusi kompromi mencakup peringkat 1 dan 2.';
    }
  }

  const compromiseSet = new Set(compromiseIds);

  const rows: VikorRowResult[] = withQ.map((row) => ({
    ...row,
    rankQ: rankQMap.get(row.id) ?? 0,
    rankS: rankSMap.get(row.id) ?? 0,
    rankR: rankRMap.get(row.id) ?? 0,
    inCompromiseSet: compromiseSet.has(row.id),
  }));

  const ranked = [...rows].sort((a, b) => a.rankQ - b.rankQ);

  return {
    v,
    weights,
    extrema: {
      fStar,
      fMinus,
      sStar,
      sMinus,
      rStar,
      rMinus,
    },
    rows,
    ranked,
    conditions: {
      dq,
      qGap,
      acceptableAdvantage,
      acceptableStability,
      compromiseIds,
      statusMessage,
    },
  };
}

/**
 * Mengonversi data alternatif + biaya kecamatan menjadi input matriks VIKOR.
 */
export function buildVikorMatrix(
  alternatives: AlternativeRecord[],
  region: RegionRecord
): VikorInputRow[] {
  return alternatives.map((alt) => ({
    id: alt.id,
    label: alt.label,
    values: {
      C1: region.costsPerPlant[alt.id as CombinationId] ?? 0,
      C2: alt.heightCm,
      C3: alt.leafCount,
      C4: alt.rootLengthCm,
      C5: alt.freshWeightG,
    },
  }));
}

export function runVikorForMode(
  alternatives: AlternativeRecord[],
  region: RegionRecord,
  profile: WeightProfile,
  v = 0.5
): VikorResult {
  const matrix = buildVikorMatrix(alternatives, region);
  return computeVikor(matrix, profile.weights, v);
}
