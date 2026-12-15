import { useEffect, useMemo, useState } from 'react';
import { Farmer } from '../components/Farmer';
import { SpeechBubble } from '../components/SpeechBubble';
import { formatNumber, formatRupiah } from '../lib/format';
import { prefersReducedMotion } from '../lib/motion';
import { runVikorForMode } from '../lib/vikor';
import type {
  AlternativeRecord,
  CombinationId,
  FarmerPose,
  RegionRecord,
  SellerRecord,
  SelectionMode,
  WeightProfile,
} from '../types';

interface ResultScreenProps {
  mode: SelectionMode;
  region: RegionRecord;
  alternatives: AlternativeRecord[];
  sellers: SellerRecord[];
  weightProfiles: Record<'biaya' | 'pertumbuhan' | 'seimbang', WeightProfile>;
  onSelectCombination: (id: CombinationId) => void;
  onBack: () => void;
}

export function ResultScreen({
  mode,
  region,
  alternatives,
  sellers,
  weightProfiles,
  onSelectCombination,
  onBack,
}: ResultScreenProps) {
  const [loading, setLoading] = useState(() =>
    !prefersReducedMotion() && (mode === 'murah' || mode === 'terdekat')
  );
  const [pickedId, setPickedId] = useState<CombinationId | null>(null);

  useEffect(() => {
    if (prefersReducedMotion()) {
      setLoading(false);
      return;
    }
    if (mode === 'murah') {
      setLoading(true);
      const t = window.setTimeout(() => setLoading(false), 2000);
      return () => window.clearTimeout(t);
    }
    if (mode === 'terdekat') {
      setLoading(true);
      const t = window.setTimeout(() => setLoading(false), 1600);
      return () => window.clearTimeout(t);
    }
    setLoading(false);
  }, [mode]);

  const profileKey =
    mode === 'murah'
      ? 'biaya'
      : mode === 'terbaik'
      ? 'pertumbuhan'
      : 'seimbang';

  const vikor = useMemo(
    () => runVikorForMode(alternatives, region, weightProfiles[profileKey]),
    [alternatives, region, weightProfiles, profileKey]
  );

  const topThree = vikor.ranked.slice(0, 3);
  const altMap = useMemo(() => {
    const m = new Map<string, AlternativeRecord>();
    alternatives.forEach((a) => m.set(a.id, a));
    return m;
  }, [alternatives]);

  useEffect(() => {
    if (topThree[0]) {
      setPickedId(topThree[0].id as CombinationId);
    }
  }, [mode, region.id]);

  // Untuk mode Terdekat: cari penjual terdekat per bahan di kecamatan terpilih (TANPA biaya/skor)
  const regionSellers = useMemo(
    () => sellers.filter((s) => s.regionId === region.id),
    [sellers, region.id]
  );

  const getNearestSellerForMaterial = (materialId: string) => {
    const matches = regionSellers.filter((s) => s.materialId === materialId);
    if (matches.length === 0) return null;
    return [...matches].sort((a, b) => a.distanceKm - b.distanceKm)[0];
  };

  if (loading) {
    const loadingPose: FarmerPose = mode === 'murah' ? 'wallet' : 'binocular';
    const loadingText =
      mode === 'murah'
        ? 'Sebentar ya, aku cek dompet dan cari kombinasi paling hemat...'
        : 'Aku teropong dulu penjual bahan terdekat di kecamatanmu...';

    return (
      <section className="screen screen--center">
        <Farmer pose={loadingPose} size={184} />
        <SpeechBubble text={loadingText} tail="bottom" />
        <p className="helper-text">Menghitung peringkat VIKOR...</p>
      </section>
    );
  }

  const farmerPose: FarmerPose = mode === 'terbaik' ? 'glow' : 'idle';
  const bubbleText =
    mode === 'murah'
      ? 'Yang termurah adalah kombinasi ini, mau dilanjut?'
      : mode === 'terdekat'
      ? `Ini 3 kombinasi seimbang & penjual terdekat di ${region.name}.`
      : 'Ini 3 kombinasi dengan pertumbuhan terbaik hasil penelitian!';

  return (
    <section className="screen">
      <div className="farmer-dialogue">
        <Farmer pose={farmerPose} size={128} />
        <SpeechBubble text={bubbleText} tail="left" />
      </div>

      {vikor.conditions.compromiseIds.length > 1 && (
        <div className="notice-box" role="note">
          <strong>Catatan Kompromi VIKOR:</strong> Beberapa kombinasi memiliki
          nilai sangat berdekatan, sehingga peringkat 1–
          {Math.min(3, vikor.conditions.compromiseIds.length)} sama-sama layak
          dipilih.
        </div>
      )}

      <div className="rank-list">
        {topThree.map((row, idx) => {
          const alt = altMap.get(row.id);
          if (!alt) return null;
          const isTop1 = idx === 0;
          const isSelected = pickedId === alt.id;
          const cardClass = [
            'rank-card',
            isTop1 ? 'rank-card--top1' : '',
            isTop1 && mode === 'terbaik' ? 'rank-card--glow' : '',
            isSelected ? 'rank-card--selected' : '',
          ]
            .filter(Boolean)
            .join(' ');

          return (
            <button
              key={alt.id}
              type="button"
              className={cardClass}
              onClick={() => setPickedId(alt.id)}
            >
              <div className="rank-card__header">
                <span className="rank-badge">Peringkat {idx + 1}</span>
                <span className="code-pill">{alt.id}</span>
              </div>

              <h3 className="rank-card__title">{alt.label}</h3>

              <div className="metrics-grid">
                <div className="metric-item">
                  <span>Tinggi</span>
                  <strong>{formatNumber(alt.heightCm)} cm</strong>
                </div>
                <div className="metric-item">
                  <span>Daun</span>
                  <strong>{formatNumber(alt.leafCount)} helai</strong>
                </div>
                <div className="metric-item">
                  <span>Akar</span>
                  <strong>{formatNumber(alt.rootLengthCm)} cm</strong>
                </div>
                <div className="metric-item">
                  <span>Bobot 28 HST</span>
                  <strong>{formatNumber(alt.freshWeightG)} g</strong>
                </div>
              </div>

              {mode === 'murah' && (
                <div className="cost-pill">
                  Perkiraan biaya/tanaman:{' '}
                  <strong>{formatRupiah(row.values.C1)}</strong>
                </div>
              )}

              {mode === 'terdekat' && (
                <div className="seller-preview-list">
                  <p className="seller-preview-title">
                    Penjual terdekat untuk bahan:
                  </p>
                  <ul>
                    {alt.materials.map((mat) => {
                      const seller = getNearestSellerForMaterial(mat.id);
                      return (
                        <li key={mat.id} className="seller-preview-item">
                          <span>{mat.name}</span>
                          {seller ? (
                            <span className="seller-tag">
                              {seller.sellerName} ({seller.distanceKm} km)
                            </span>
                          ) : (
                            <span className="neutral-badge">
                              belum ada data penjual
                            </span>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
            </button>
          );
        })}
      </div>

      <div className="action-bar">
        <button type="button" className="btn btn--ghost" onClick={onBack}>
          Ganti pilihan
        </button>
        <button
          type="button"
          className="btn btn--primary"
          disabled={!pickedId}
          onClick={() => pickedId && onSelectCombination(pickedId)}
        >
          Lanjut pilih jumlah
        </button>
      </div>
    </section>
  );
}
