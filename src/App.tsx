import { useEffect, useRef, useState } from 'react';
import anime from 'animejs';
import alternativesJson from './data/alternatives.json';
import guideJson from './data/guide.json';
import regionsJson from './data/regions.json';
import sellersJson from './data/sellers.json';
import weightsJson from './data/weights.json';
import { prefersReducedMotion } from './lib/motion';
import { clearProgress, loadProgress, saveProgress } from './lib/storage';
import { ChoiceScreen } from './screens/ChoiceScreen';
import { DetailsScreen } from './screens/DetailsScreen';
import { IntroScreen } from './screens/IntroScreen';
import { PrepScreen } from './screens/PrepScreen';
import { QuantityScreen } from './screens/QuantityScreen';
import { ResultScreen } from './screens/ResultScreen';
import { TrackerScreen } from './screens/TrackerScreen';
import type {
  AlternativeRecord,
  CombinationId,
  FarmerPose,
  GuideData,
  PlantProgressState,
  RegionRecord,
  SellerRecord,
  SelectionMode,
  WeightProfile,
  WeightProfileKey,
} from './types';

type ScreenStep = 'intro' | 'choice' | 'result' | 'quantity' | 'prep' | 'tracker';

const alternatives = alternativesJson as AlternativeRecord[];
const regions = regionsJson as RegionRecord[];
const sellers = sellersJson as SellerRecord[];
const weightProfiles = weightsJson as Record<WeightProfileKey, WeightProfile>;
const guide = guideJson as GuideData;

function isDetailsRoute(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.location.pathname.endsWith('/rincian') ||
    window.location.hash === '#/rincian'
  );
}

export function App() {
  const [showDetails, setShowDetails] = useState<boolean>(() => isDetailsRoute());
  const [savedProgress, setSavedProgress] = useState<PlantProgressState | null>(
    () => loadProgress()
  );

  const [step, setStep] = useState<ScreenStep>(() =>
    loadProgress() ? 'tracker' : 'intro'
  );
  const [introPose, setIntroPose] = useState<FarmerPose>('wave');
  const [selectedRegionId, setSelectedRegionId] = useState<string>(
    () => savedProgress?.regionId ?? regions[0]?.id ?? ''
  );
  const [mode, setMode] = useState<SelectionMode>(
    () => savedProgress?.mode ?? 'murah'
  );
  const [combinationId, setCombinationId] = useState<CombinationId>(
    () => savedProgress?.combinationId ?? alternatives[0].id
  );
  const [plantCount, setPlantCount] = useState<number>(
    () => savedProgress?.plantCount ?? 6
  );

  const stageRef = useRef<HTMLDivElement | null>(null);

  // Dengarkan perubahan URL/hash untuk halaman tersembunyi /rincian
  useEffect(() => {
    const syncRoute = () => setShowDetails(isDetailsRoute());
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  // Transisi antarlayar yang halus dengan anime.js
  useEffect(() => {
    if (!stageRef.current || prefersReducedMotion()) return;
    anime({
      targets: stageRef.current,
      opacity: [0, 1],
      translateY: [10, 0],
      duration: 320,
      easing: 'easeOutCubic',
    });
  }, [step, showDetails]);

  const activeRegion =
    regions.find((r) => r.id === selectedRegionId) ?? regions[0];
  const activeCombination =
    alternatives.find((a) => a.id === combinationId) ?? alternatives[0];

  const handleIntroStart = () => {
    if (prefersReducedMotion()) {
      setStep('choice');
      return;
    }
    setIntroPose('jump');
    window.setTimeout(() => {
      setIntroPose('wave');
      setStep('choice');
    }, 560);
  };

  const handleChooseMode = (chosenMode: SelectionMode) => {
    setMode(chosenMode);
    setStep('result');
  };

  const handleSelectCombination = (id: CombinationId) => {
    setCombinationId(id);
    setStep('quantity');
  };

  const handleProceedToPrep = (count: number) => {
    setPlantCount(count);
    setStep('prep');
  };

  const handleConfirmStartPlanting = () => {
    const newProgress: PlantProgressState = {
      startDateIso: new Date().toISOString(),
      combinationId,
      plantCount,
      mode,
      regionId: activeRegion.id,
      completedTasksByDay: {},
    };
    saveProgress(newProgress);
    setSavedProgress(newProgress);
    setStep('tracker');
  };

  const handleToggleTask = (day: number, taskId: string) => {
    if (!savedProgress) return;
    const prev = savedProgress.completedTasksByDay[day] ?? [];
    const exists = prev.includes(taskId);
    const nextDayTasks = exists
      ? prev.filter((id) => id !== taskId)
      : [...prev, taskId];

    const updated: PlantProgressState = {
      ...savedProgress,
      completedTasksByDay: {
        ...savedProgress.completedTasksByDay,
        [day]: nextDayTasks,
      },
    };
    saveProgress(updated);
    setSavedProgress(updated);
  };

  const handleReset = () => {
    clearProgress();
    setSavedProgress(null);
    setIntroPose('wave');
    setStep('intro');
  };

  const handleBackFromDetails = () => {
    if (window.location.pathname === '/rincian') {
      window.history.pushState({}, '', '/');
    } else if (window.location.hash === '#/rincian') {
      window.history.pushState({}, '', '#');
    }
    setShowDetails(false);
  };

  const stepNumber =
    step === 'choice' ? 1 : step === 'result' ? 2 : step === 'quantity' ? 3 : 0;

  return (
    <div className="app-shell">
      {!showDetails && stepNumber > 0 && (
        <header className="top-nav">
          <div className="top-nav__brand">
            <span className="top-nav__dot" aria-hidden="true" />
            <span>Petani Sawi</span>
          </div>
          <div className="step-pills" aria-label={`Langkah ${stepNumber} dari 3`}>
            {[1, 2, 3].map((n) => (
              <span
                key={n}
                className={`step-pill ${
                  n === stepNumber
                    ? 'step-pill--active'
                    : n < stepNumber
                    ? 'step-pill--done'
                    : ''
                }`}
              />
            ))}
          </div>
        </header>
      )}

      <main className="app-main" ref={stageRef}>
        {showDetails ? (
          <DetailsScreen
            alternatives={alternatives}
            regions={regions}
            weightProfiles={weightProfiles}
            onBackToApp={handleBackFromDetails}
          />
        ) : step === 'intro' ? (
          <IntroScreen pose={introPose} onStart={handleIntroStart} />
        ) : step === 'choice' ? (
          <ChoiceScreen
            regions={regions}
            selectedRegionId={activeRegion.id}
            onSelectRegion={setSelectedRegionId}
            onChooseMode={handleChooseMode}
          />
        ) : step === 'result' ? (
          <ResultScreen
            mode={mode}
            region={activeRegion}
            alternatives={alternatives}
            sellers={sellers}
            weightProfiles={weightProfiles}
            onSelectCombination={handleSelectCombination}
            onBack={() => setStep('choice')}
          />
        ) : step === 'quantity' ? (
          <QuantityScreen
            mode={mode}
            region={activeRegion}
            combination={activeCombination}
            sellers={sellers}
            initialCount={plantCount}
            onStartPlanting={handleProceedToPrep}
            onBack={() => setStep('result')}
          />
        ) : step === 'prep' ? (
          <PrepScreen
            combination={activeCombination}
            plantCount={plantCount}
            onReady={handleConfirmStartPlanting}
            onBack={() => setStep('quantity')}
          />
        ) : (
          savedProgress && (
            <TrackerScreen
              progress={savedProgress}
              combination={
                alternatives.find((a) => a.id === savedProgress.combinationId) ??
                activeCombination
              }
              guide={guide}
              onToggleTask={handleToggleTask}
              onReset={handleReset}
            />
          )
        )}
      </main>
    </div>
  );
}

export default App;
