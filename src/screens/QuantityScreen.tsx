import { useEffect, useMemo, useState } from 'react';
import { Farmer } from '../components/Farmer';
import { SpeechBubble } from '../components/SpeechBubble';
import { formatNumber, formatRupiah } from '../lib/format';
import { prefersReducedMotion } from '../lib/motion';
import type {
  AlternativeRecord,
  FarmerPose,
  RegionRecord,
  SellerRecord,
  SelectionMode,
} from '../types';

interface QuantityScreenProps {
  mode: SelectionMode;
  region: RegionRecord;
  combination: AlternativeRecord;
  sellers: SellerRecord[];
  initialCount: number;
  onStartPlanting: (plantCount: number) => void;
  onBack: () => void;
}

export function QuantityScreen({
  mode,
  region,
  combination,
  sellers,
  initialCount,
  onStartPlanting,
  onBack,
}: QuantityScreenProps) {
  const [count, setCount] = useState(initialCount);
  const [calculating, setCalculating] = useState(false);
  const [calculatedCount, setCalculatedCount] = useState<number | null>(
    initialCount
  );

  const regionSellers = useMemo(
    () => sellers.filter((s) => s.regionId === region.id),
    [sellers, region.id]
  );

  const triggerCalculate = (nextCount: number) => {
    const safe = Math.max(1, Math.min(500, nextCount));
    setCount(safe);
    if (prefersReducedMotion()) {
      setCalculatedCount(safe);
      return;
    }
    setCalculating(true);
  };

  useEffect(() => {
    if (!calculating) return;
    const t = window.setTimeout(() => {
      setCalculatedCount(count);
      setCalculating(false);
    }, 550);
    return () => window.clearTimeout(t);
  }, [calculating, count]);

  const activeCount = calculatedCount ?? count;

  // Cari penjual sesuai mode:
  // - Murah & Terbaik: penjual harga terendah di kecamatan
  // - Terdekat: penjual jarak terdekat (tanpa harga/skor)
  const findSellerForMaterial = (materialId: string): SellerRecord | null => {
    const matches = regionSellers.filter((s) => s.materialId === materialId);
    if (matches.length === 0) return null;
    if (mode === 'terdekat') {
      return [...matches].sort((a, b) => a.distanceKm - b.distanceKm)[0];
    }
    return [...matches].sort((a, b) => a.price - b.price)[0];
  };

  const estimatedCapital =
    mode === 'terdekat'
      ? null
      : (region.costsPerPlant[combination.id] ?? 0) * activeCount;

  const estimatedHarvestG = combination.freshWeightG * activeCount;

  const farmerPose: FarmerPose = calculating ? 'think' : 'idle';
  const bubbleText = calculating
    ? 'Sebentar, aku hitung total kebutuhan dan panennya...'
    : 'Mau bikin berapa tanaman hidroponik?';

  return (
    <section className="screen">
      <div className="farmer-dialogue">
        <Farmer pose={farmerPose} size={128} />
        <SpeechBubble text={bubbleText} tail="left" />
      </div>

      <div className="card">
        <p className="combo-summary">
          Kombinasi terpilih: <strong>{combination.label}</strong>
        </p>

        <div className="stepper" aria-label="Jumlah tanaman hidroponik">
          <button
            type="button"
            className="stepper__btn"
            aria-label="Kurangi jumlah tanaman"
            onClick={() => triggerCalculate(count - 1)}
          >
            −
          </button>
          <input
            type="number"
            min={1}
            max={500}
            className="stepper__input"
            value={count}
            onChange={(e) => {
              const val = parseInt(e.target.value, 10);
              if (!Number.isNaN(val)) {
                triggerCalculate(val);
              }
            }}
            aria-label="Jumlah tanaman"
          />
          <button
            type="button"
            className="stepper__btn"
            aria-label="Tambah jumlah tanaman"
            onClick={() => triggerCalculate(count + 1)}
          >
            +
          </button>
        </div>
      </div>

      <div className="card">
        <h2 className="section-title">
          Kebutuhan Bahan ({activeCount} tanaman)
        </h2>
        <ul className="material-list">
          {combination.materials.map((mat) => {
            const totalAmount = mat.amountPerPlant * activeCount;
            const seller = findSellerForMaterial(mat.id);

            return (
              <li key={mat.id} className="material-item">
                <div className="material-item__info">
                  <strong>{mat.name}</strong>
                  <span>
                    {formatNumber(totalAmount)} {mat.unit}
                  </span>
                </div>
                <div className="material-item__seller">
                  {seller ? (
                    <a
                      href={seller.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="seller-link"
                    >
                      {seller.sellerName}
                      {mode === 'terdekat'
                        ? ` (${seller.distanceKm} km)`
                        : ` • ${formatRupiah(seller.price)}/${seller.unit}`}
                    </a>
                  ) : (
                    <span className="neutral-badge">belum ada data penjual</span>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="summary-cards">
        {estimatedCapital !== null && (
          <div className="summary-box summary-box--capital">
            <span>Estimasi Modal ({region.name})</span>
            <strong>{formatRupiah(estimatedCapital)}</strong>
            <small>Harga rata-rata kecamatan × {activeCount} tanaman</small>
          </div>
        )}

        <div className="summary-box summary-box--harvest">
          <span>Estimasi Total Panen (28 HST)</span>
          <strong>
            {formatNumber(estimatedHarvestG, 0)} gram (
            {formatNumber(estimatedHarvestG / 1000, 2)} kg)
          </strong>
          <small>
            {activeCount} × {formatNumber(combination.freshWeightG)} g bobot
            basah bersih
          </small>
        </div>
      </div>

      <div className="action-bar">
        <button type="button" className="btn btn--ghost" onClick={onBack}>
          Kembali
        </button>
        <button
          type="button"
          className="btn btn--primary btn--xl"
          onClick={() => onStartPlanting(activeCount)}
        >
          Mulai tanam!
        </button>
      </div>
    </section>
  );
}
