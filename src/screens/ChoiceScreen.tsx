import { useState } from 'react';
import { Farmer } from '../components/Farmer';
import { MapPinIcon, TrophyIcon, WalletIcon } from '../components/Icons';
import { SpeechBubble } from '../components/SpeechBubble';
import { findNearestRegion } from '../lib/geo';
import type { FarmerPose, RegionRecord, SelectionMode } from '../types';

interface ChoiceScreenProps {
  regions: RegionRecord[];
  selectedRegionId: string;
  onSelectRegion: (regionId: string) => void;
  onChooseMode: (mode: SelectionMode) => void;
}

export function ChoiceScreen({
  regions,
  selectedRegionId,
  onSelectRegion,
  onChooseMode,
}: ChoiceScreenProps) {
  const [geoStatus, setGeoStatus] = useState<string | null>(null);
  const [detecting, setDetecting] = useState(false);
  const [hoveredMode, setHoveredMode] = useState<SelectionMode | null>(null);

  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      setGeoStatus('Browser tidak mendukung deteksi lokasi.');
      return;
    }
    setDetecting(true);
    setGeoStatus('Mencari kecamatan terdekat...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const nearest = findNearestRegion(
          pos.coords.latitude,
          pos.coords.longitude,
          regions
        );
        if (nearest) {
          onSelectRegion(nearest.region.id);
          setGeoStatus(
            `Terdeteksi paling dekat dengan ${nearest.region.name}.`
          );
        }
        setDetecting(false);
      },
      () => {
        setGeoStatus(
          'Izin lokasi ditolak atau tidak tersedia. Silakan pilih kecamatan manual.'
        );
        setDetecting(false);
      },
      { enableHighAccuracy: false, timeout: 8000 }
    );
  };

  const farmerPose: FarmerPose =
    hoveredMode === 'murah'
      ? 'wallet'
      : hoveredMode === 'terdekat'
      ? 'binocular'
      : hoveredMode === 'terbaik'
      ? 'ready'
      : 'think';

  const farmerText =
    hoveredMode === 'murah'
      ? 'Cari yang paling ramah di dompet? Yuk kita hitung!'
      : hoveredMode === 'terdekat'
      ? 'Aku teropong dulu penjual terdekat di kecamatanmu!'
      : hoveredMode === 'terbaik'
      ? 'Siap! Kita pilih yang pertumbuhannya paling subur!'
      : 'Mau yang murah, terdekat, atau paling bagus kualitasnya?';

  return (
    <section className="screen">
      <div className="farmer-dialogue">
        <Farmer pose={farmerPose} size={136} />
        <SpeechBubble text={farmerText} tail="left" />
      </div>

      <div className="card">
        <label htmlFor="region-select" className="field-label">
          1. Pilih Kecamatan Kamu
        </label>
        <div className="region-row">
          <select
            id="region-select"
            className="select-input"
            value={selectedRegionId}
            onChange={(e) => onSelectRegion(e.target.value)}
          >
            {regions.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name} — {r.city}
              </option>
            ))}
          </select>
          <button
            type="button"
            className="btn btn--secondary"
            onClick={handleDetectLocation}
            disabled={detecting}
          >
            {detecting ? 'Mencari...' : 'Deteksi lokasi'}
          </button>
        </div>
        {geoStatus && <p className="helper-text">{geoStatus}</p>}
      </div>

      <div className="choice-grid">
        <button
          type="button"
          className="choice-card choice-card--murah"
          onMouseEnter={() => setHoveredMode('murah')}
          onMouseLeave={() => setHoveredMode(null)}
          onFocus={() => setHoveredMode('murah')}
          onBlur={() => setHoveredMode(null)}
          onClick={() => onChooseMode('murah')}
        >
          <div className="choice-card__icon">
            <WalletIcon size={44} />
          </div>
          <div className="choice-card__body">
            <h2>Murah</h2>
            <p>Prioritas biaya modal paling hemat per tanaman.</p>
          </div>
        </button>

        <button
          type="button"
          className="choice-card choice-card--terdekat"
          onMouseEnter={() => setHoveredMode('terdekat')}
          onMouseLeave={() => setHoveredMode(null)}
          onFocus={() => setHoveredMode('terdekat')}
          onBlur={() => setHoveredMode(null)}
          onClick={() => onChooseMode('terdekat')}
        >
          <div className="choice-card__icon">
            <MapPinIcon size={44} />
          </div>
          <div className="choice-card__body">
            <h2>Terdekat</h2>
            <p>Cari penjual bahan terdekat di kecamatanmu.</p>
          </div>
        </button>

        <button
          type="button"
          className="choice-card choice-card--terbaik"
          onMouseEnter={() => setHoveredMode('terbaik')}
          onMouseLeave={() => setHoveredMode(null)}
          onFocus={() => setHoveredMode('terbaik')}
          onBlur={() => setHoveredMode(null)}
          onClick={() => onChooseMode('terbaik')}
        >
          <div className="choice-card__icon">
            <TrophyIcon size={44} />
          </div>
          <div className="choice-card__body">
            <h2>Terbaik</h2>
            <p>Prioritas hasil pertumbuhan sawi paling subur.</p>
          </div>
        </button>
      </div>
    </section>
  );
}
