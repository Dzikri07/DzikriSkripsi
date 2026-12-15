import { describe, expect, it } from 'vitest';
import alternativesData from '../data/alternatives.json';
import regionsData from '../data/regions.json';
import weightsData from '../data/weights.json';
import type { AlternativeRecord, RegionRecord, WeightProfile } from '../types';
import { computeVikor, runVikorForMode, type VikorInputRow } from './vikor';

describe('computeVikor', () => {
  it('cocok dengan contoh hitung manual 3 alternatif', () => {
    // Contoh manual:
    // Bobot: C1=0.4 (cost), C2=0.2 (benefit), C3=0.2 (benefit), C4=0.1 (benefit), C5=0.1 (benefit)
    // A1: [1000, 20, 10, 15, 80]
    // A2: [2000, 25, 12, 20, 100]
    // A3: [1500, 22, 11, 18, 90]
    //
    // f*:  C1=1000, C2=25, C3=12, C4=20, C5=100
    // f-:  C1=2000, C2=20, C3=10, C4=15, C5=80
    //
    // Jarak terbobot:
    // A1: [0, 0.2, 0.2, 0.1, 0.1] -> S1 = 0.6, R1 = 0.2
    // A2: [0.4, 0, 0, 0, 0]       -> S2 = 0.4, R2 = 0.4
    // A3: [0.2, 0.12, 0.1, 0.04, 0.05] -> S3 = 0.51, R3 = 0.2
    //
    // S* = 0.4, S- = 0.6
    // R* = 0.2, R- = 0.4
    // Dengan v = 0.5:
    // Q1 = 0.5*(0.6-0.4)/0.2 + 0.5*(0.2-0.2)/0.2 = 0.5
    // Q2 = 0.5*(0.4-0.4)/0.2 + 0.5*(0.4-0.2)/0.2 = 0.5
    // Q3 = 0.5*(0.51-0.4)/0.2 + 0.5*(0.2-0.2)/0.2 = 0.275
    // Peringkat Q: A3 (0.275), lalu A2 (S=0.4 < S1=0.6), lalu A1.
    // DQ = 1/(3-1) = 0.5. Gap Q2 - Q3 = 0.5 - 0.275 = 0.225 < 0.5 -> C1 gagal -> kompromi semua yang selisih < 0.5 (A3, A2, A1).
    const items: VikorInputRow[] = [
      { id: 'A1', label: 'A1', values: { C1: 1000, C2: 20, C3: 10, C4: 15, C5: 80 } },
      { id: 'A2', label: 'A2', values: { C1: 2000, C2: 25, C3: 12, C4: 20, C5: 100 } },
      { id: 'A3', label: 'A3', values: { C1: 1500, C2: 22, C3: 11, C4: 18, C5: 90 } },
    ];
    const weights = { C1: 0.4, C2: 0.2, C3: 0.2, C4: 0.1, C5: 0.1 };

    const res = computeVikor(items, weights, 0.5);

    expect(res.extrema.fStar.C1).toBe(1000);
    expect(res.extrema.fMinus.C1).toBe(2000);
    expect(res.extrema.fStar.C5).toBe(100);
    expect(res.extrema.fMinus.C5).toBe(80);

    const a1 = res.rows.find((r) => r.id === 'A1')!;
    const a2 = res.rows.find((r) => r.id === 'A2')!;
    const a3 = res.rows.find((r) => r.id === 'A3')!;

    expect(a1.S).toBeCloseTo(0.6, 6);
    expect(a1.R).toBeCloseTo(0.2, 6);
    expect(a1.Q).toBeCloseTo(0.5, 6);

    expect(a2.S).toBeCloseTo(0.4, 6);
    expect(a2.R).toBeCloseTo(0.4, 6);
    expect(a2.Q).toBeCloseTo(0.5, 6);

    expect(a3.S).toBeCloseTo(0.51, 6);
    expect(a3.R).toBeCloseTo(0.2, 6);
    expect(a3.Q).toBeCloseTo(0.275, 6);

    expect(res.ranked.map((r) => r.id)).toEqual(['A3', 'A2', 'A1']);
    expect(res.conditions.dq).toBeCloseTo(0.5, 6);
    expect(res.conditions.acceptableAdvantage).toBe(false);
    expect(res.conditions.acceptableStability).toBe(true);
    expect(res.conditions.compromiseIds).toEqual(['A3', 'A2', 'A1']);
  });

  it('menangani pembagi nol ketika kriteria atau S/R bernilai identik', () => {
    const items: VikorInputRow[] = [
      { id: 'X1', label: 'X1', values: { C1: 1500, C2: 20, C3: 10, C4: 15, C5: 80 } },
      { id: 'X2', label: 'X2', values: { C1: 1500, C2: 20, C3: 10, C4: 15, C5: 80 } },
    ];
    const weights = { C1: 0.2, C2: 0.2, C3: 0.2, C4: 0.2, C5: 0.2 };

    const res = computeVikor(items, weights, 0.5);
    for (const row of res.rows) {
      expect(Number.isNaN(row.S)).toBe(false);
      expect(Number.isNaN(row.R)).toBe(false);
      expect(Number.isNaN(row.Q)).toBe(false);
      expect(row.Q).toBe(0);
    }
  });

  it('menghitung 12 alternatif dari data contoh dengan DQ = 1/11', () => {
    const alts = alternativesData as AlternativeRecord[];
    const region = (regionsData as RegionRecord[])[0];
    const profiles = weightsData as Record<'biaya' | 'pertumbuhan' | 'seimbang', WeightProfile>;

    const resBiaya = runVikorForMode(alts, region, profiles.biaya);
    const resPertumbuhan = runVikorForMode(alts, region, profiles.pertumbuhan);
    const resSeimbang = runVikorForMode(alts, region, profiles.seimbang);

    expect(resBiaya.ranked).toHaveLength(12);
    expect(resBiaya.conditions.dq).toBeCloseTo(1 / 11, 8);
    expect(resPertumbuhan.ranked[0].id).toBe('B0M0');
    expect(resSeimbang.ranked[0].Q).toBeGreaterThanOrEqual(0);
    expect(resSeimbang.ranked[0].Q).toBeLessThanOrEqual(resSeimbang.ranked[1].Q);
  });
});
