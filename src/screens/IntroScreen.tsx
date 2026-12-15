import { Farmer } from '../components/Farmer';
import { SpeechBubble } from '../components/SpeechBubble';
import type { FarmerPose } from '../types';

interface IntroScreenProps {
  pose: FarmerPose;
  onStart: () => void;
}

export function IntroScreen({ pose, onStart }: IntroScreenProps) {
  return (
    <section className="screen screen--intro">
      <div className="hero-stage">
        <SpeechBubble
          text="Haloo, apakah kau siap untuk menanam sawi?"
          tail="bottom"
        />
        <div className="farmer-stage">
          <Farmer pose={pose} size={196} />
        </div>
      </div>

      <div className="intro-card">
        <h1 className="app-title">Petani Sawi</h1>
        <p className="app-subtitle">
          Pemandu interaktif menanam sawi samhong hidroponik sistem wick dari
          hari ke-1 sampai panen hari ke-28.
        </p>
        <button
          type="button"
          className="btn btn--primary btn--xl"
          onClick={onStart}
        >
          Siap!
        </button>
      </div>
    </section>
  );
}
