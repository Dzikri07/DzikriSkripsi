import { useState } from 'react';
import { Farmer } from '../components/Farmer';
import { SpeechBubble } from '../components/SpeechBubble';
import { TutorialScene } from '../components/TutorialScene';
import type { AlternativeRecord, FarmerPose } from '../types';

interface PrepScreenProps {
  combination: AlternativeRecord;
  plantCount: number;
  onReady: () => void;
  onBack: () => void;
}

const REQUIRED_TOOLS = [
  'Botol bekas / bak tanam',
  'Gunting atau cutter',
  'Kain flanel (sumbu)',
  'Media tanam & benih sawi',
  'Nutrisi AB Mix / Bio-slurry',
  'Lakban/cat gelap anti-lumut',
];

const WICK_TUTORIAL_STEPS = [
  {
    step: 1 as const,
    title: '1. Potong Botol / Siapkan Wadah',
    desc: 'Cuci bersih botol plastik 1,5 L lalu potong 1/3 dari atas. Balikkan bagian leher botol seperti corong di atas bagian bawah wadah. Untuk bak tanam, lubangi tutup sesuai ukuran netpot.',
  },
  {
    step: 2 as const,
    title: '2. Pasang Sumbu Kain Flanel (Wick)',
    desc: 'Potong kain flanel ±2×20 cm. Masukkan lewat lubang tutup botol atau dasar netpot sehingga sebagian menyentuh media tanam dan sisanya menjuntai ke dasar bak larutan.',
  },
  {
    step: 3 as const,
    title: '3. Semai & Siapkan Media Tanam',
    desc: 'Basahi media tanam hingga lembap (tidak becek), masukkan 1 benih sawi per lubang. Setelah berumur 7–10 hari (2–3 daun sejati), bibit siap dipindah tanam.',
  },
  {
    step: 4 as const,
    title: '4. Racik Larutan Nutrisi Terpisah',
    desc: 'Encerkan pekatan A dan pekatan B (atau campuran bio-slurry yang sudah disaring) di air bersih secara terpisah terlebih dahulu, baru dicampur dan diaduk rata di bak nutrisi.',
  },
  {
    step: 5 as const,
    title: '5. Pindah Tanam & Celah Udara Akar',
    desc: 'Atur tinggi larutan agar menyentuh ujung bawah sumbu flanel, namun sisakan celah udara 1–2 cm di bawah netpot agar akar bisa bernapas dan tidak busuk.',
  },
  {
    step: 6 as const,
    title: '6. Pelindung Gelap & Sinar Matahari',
    desc: 'Lapisi bagian luar wadah transparan dengan lakban/cat gelap agar lumut tidak tumbuh, lalu tempatkan di area yang mendapat sinar matahari pagi 4–6 jam/hari.',
  },
];

export function PrepScreen({
  combination,
  plantCount,
  onReady,
  onBack,
}: PrepScreenProps) {
  const [showTutorial, setShowTutorial] = useState(false);

  const farmerPose: FarmerPose = showTutorial ? 'wave' : 'ready';
  const bubbleText = showTutorial
    ? 'Ikuti 6 langkah ini pelan-pelan ya. Kalau sudah beres, langsung mulai pantau!'
    : 'Apakah kamu sudah siap membuat sawi hidroponik?';

  return (
    <section className="screen">
      <div className="farmer-dialogue">
        <Farmer pose={farmerPose} size={136} />
        <SpeechBubble text={bubbleText} tail="left" />
      </div>

      <div className="card">
        <p className="combo-summary" style={{ marginBottom: 14 }}>
          Rencana tanam: <strong>{plantCount} tanaman</strong> ({combination.label})
        </p>

        <div className="prep-actions">
          <button
            type="button"
            className="btn btn--primary btn--xl"
            onClick={onReady}
          >
            Sudah Siap, Mulai Pantau!
          </button>

          <button
            type="button"
            className="btn btn--secondary btn--xl"
            onClick={() => setShowTutorial((prev) => !prev)}
          >
            {showTutorial
              ? 'Tutup Tutorial Perakitan'
              : 'Lihat Tutorial Membuat Hidroponik'}
          </button>
        </div>
      </div>

      {showTutorial && (
        <>
          <div className="card">
            <h2 className="section-title">Alat & Bahan yang Dibutuhkan</h2>
            <div className="tools-chip-grid">
              {REQUIRED_TOOLS.map((tool, i) => (
                <span key={i} className="tool-chip">
                  {tool}
                </span>
              ))}
            </div>
          </div>

          <div className="card">
            <h2 className="section-title">
              Langkah Perakitan Sistem Wick (Visual)
            </h2>
            <ol className="tutorial-list">
              {WICK_TUTORIAL_STEPS.map((item) => (
                <li key={item.step} className="tutorial-item">
                  <TutorialScene step={item.step} />
                  <strong>{item.title}</strong>
                  <p>{item.desc}</p>
                </li>
              ))}
            </ol>
          </div>
        </>
      )}

      <div className="action-bar">
        <button type="button" className="btn btn--ghost" onClick={onBack}>
          Kembali ubah jumlah
        </button>
      </div>
    </section>
  );
}
