import { useMemo, useState } from 'react';
import { formatNumber, formatRupiah } from '../lib/format';
import { CRITERIA_META, runVikorForMode } from '../lib/vikor';
import type {
  AlternativeRecord,
  RegionRecord,
  WeightProfile,
  WeightProfileKey,
} from '../types';

interface DetailsScreenProps {
  alternatives: AlternativeRecord[];
  regions: RegionRecord[];
  weightProfiles: Record<WeightProfileKey, WeightProfile>;
  onBackToApp: () => void;
}

/**
 * Halaman tersembunyi /rincian untuk audit perhitungan VIKOR dengan Excel.
 */
export function DetailsScreen({
  alternatives,
  regions,
  weightProfiles,
  onBackToApp,
}: DetailsScreenProps) {
  const [regionId, setRegionId] = useState(regions[0]?.id ?? '');
  const [profileKey, setProfileKey] = useState<WeightProfileKey>('seimbang');
  const [vValue, setVValue] = useState(0.5);

  const region =
    regions.find((r) => r.id === regionId) ?? regions[0];
  const profile = weightProfiles[profileKey];

  const vikor = useMemo(
    () => runVikorForMode(alternatives, region, profile, vValue),
    [alternatives, region, profile, vValue]
  );

  return (
    <section className="screen screen--wide">
      <div className="details-header">
        <div>
          <h1 className="page-heading">Rincian Matriks & VIKOR</h1>
          <p className="helper-text">
            Halaman verifikasi perhitungan VIKOR (cocokkan dengan Excel).
          </p>
        </div>
        <button type="button" className="btn btn--secondary" onClick={onBackToApp}>
          Kembali ke Aplikasi
        </button>
      </div>

      <div className="card details-controls">
        <div>
          <label htmlFor="detail-region" className="field-label">
            Kecamatan
          </label>
          <select
            id="detail-region"
            className="select-input"
            value={region.id}
            onChange={(e) => setRegionId(e.target.value)}
          >
            {regions.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="detail-profile" className="field-label">
            Profil Bobot BWM
          </label>
          <select
            id="detail-profile"
            className="select-input"
            value={profileKey}
            onChange={(e) => setProfileKey(e.target.value as WeightProfileKey)}
          >
            <option value="biaya">Biaya (Murah)</option>
            <option value="seimbang">Seimbang (Terdekat)</option>
            <option value="pertumbuhan">Pertumbuhan (Terbaik)</option>
          </select>
        </div>

        <div>
          <label htmlFor="detail-v" className="field-label">
            Nilai v (bobot strategi kelompok)
          </label>
          <input
            id="detail-v"
            type="number"
            min={0}
            max={1}
            step={0.1}
            className="select-input"
            value={vValue}
            onChange={(e) => {
              const n = parseFloat(e.target.value);
              if (!Number.isNaN(n)) setVValue(Math.min(1, Math.max(0, n)));
            }}
          />
        </div>
      </div>

      <div className="card">
        <h2 className="section-title">Kondisi VIKOR</h2>
        <div className="details-summary-grid">
          <div>
            <span>DQ = 1 / (12 - 1)</span>
            <strong>{vikor.conditions.dq.toFixed(6)}</strong>
          </div>
          <div>
            <span>Q(A2) - Q(A1)</span>
            <strong>{vikor.conditions.qGap.toFixed(6)}</strong>
          </div>
          <div>
            <span>Acceptable Advantage (C1)</span>
            <strong>
              {vikor.conditions.acceptableAdvantage ? 'Terpenuhi' : 'Gagal'}
            </strong>
          </div>
          <div>
            <span>Acceptable Stability (C2)</span>
            <strong>
              {vikor.conditions.acceptableStability ? 'Terpenuhi' : 'Gagal'}
            </strong>
          </div>
        </div>
        <p className="helper-text" style={{ marginTop: 10 }}>
          {vikor.conditions.statusMessage} — Solusi kompromi:{' '}
          <strong>{vikor.conditions.compromiseIds.join(', ')}</strong>
        </p>
      </div>

      <div className="card table-wrap">
        <h2 className="section-title">Matriks Keputusan, S, R, dan Q</h2>
        <table className="vikor-table">
          <thead>
            <tr>
              <th>Rank Q</th>
              <th>Kode</th>
              {CRITERIA_META.map((c) => (
                <th key={c.key}>
                  {c.key} ({c.type})<br />
                  <small>w={profile.weights[c.key].toFixed(2)}</small>
                </th>
              ))}
              <th>S</th>
              <th>R</th>
              <th>Q</th>
              <th>Kompromi</th>
            </tr>
          </thead>
          <tbody>
            <tr className="extrema-row">
              <td colSpan={2}>f* (Terbaik)</td>
              <td>{formatRupiah(vikor.extrema.fStar.C1)}</td>
              <td>{vikor.extrema.fStar.C2}</td>
              <td>{vikor.extrema.fStar.C3}</td>
              <td>{vikor.extrema.fStar.C4}</td>
              <td>{vikor.extrema.fStar.C5}</td>
              <td>S*={vikor.extrema.sStar.toFixed(4)}</td>
              <td>R*={vikor.extrema.rStar.toFixed(4)}</td>
              <td colSpan={2}>—</td>
            </tr>
            <tr className="extrema-row">
              <td colSpan={2}>f- (Terburuk)</td>
              <td>{formatRupiah(vikor.extrema.fMinus.C1)}</td>
              <td>{vikor.extrema.fMinus.C2}</td>
              <td>{vikor.extrema.fMinus.C3}</td>
              <td>{vikor.extrema.fMinus.C4}</td>
              <td>{vikor.extrema.fMinus.C5}</td>
              <td>S-={vikor.extrema.sMinus.toFixed(4)}</td>
              <td>R-={vikor.extrema.rMinus.toFixed(4)}</td>
              <td colSpan={2}>—</td>
            </tr>
            {vikor.ranked.map((row) => (
              <tr
                key={row.id}
                className={row.inCompromiseSet ? 'compromise-row' : ''}
              >
                <td>#{row.rankQ}</td>
                <td>
                  <strong>{row.id}</strong>
                </td>
                <td>{formatRupiah(row.values.C1)}</td>
                <td>{formatNumber(row.values.C2)}</td>
                <td>{formatNumber(row.values.C3)}</td>
                <td>{formatNumber(row.values.C4)}</td>
                <td>{formatNumber(row.values.C5)}</td>
                <td>
                  {row.S.toFixed(4)} <small>(#{row.rankS})</small>
                </td>
                <td>
                  {row.R.toFixed(4)} <small>(#{row.rankR})</small>
                </td>
                <td>
                  <strong>{row.Q.toFixed(4)}</strong>
                </td>
                <td>{row.inCompromiseSet ? 'Ya' : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
