import { useEffect, useMemo, useRef, useState } from 'react';
import anime from 'animejs';
import { BellIcon } from './components/Icons';
import { NotificationCenter } from './components/NotificationCenter';
import alternativesJson from './data/alternatives.json';
import guideJson from './data/guide.json';
import regionsJson from './data/regions.json';
import sellersJson from './data/sellers.json';
import weightsJson from './data/weights.json';
import { prefersReducedMotion } from './lib/motion';
import {
  evaluateTasksAndNotifications,
  makeTaskKey,
} from './lib/notifications';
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
  SmartNotification,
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
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [focusRequest, setFocusRequest] = useState<{
    day: number;
    taskId: string;
    nonce: number;
  } | null>(null);

  const stageRef = useRef<HTMLDivElement | null>(null);

  const evaluation = useMemo(() => {
    if (!savedProgress) return null;
    return evaluateTasksAndNotifications({
      progress: savedProgress,
      guide,
    });
  }, [savedProgress]);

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
      readNotificationIds: [],
      skippedTasksByKey: {},
      completionHistory: [],
      simulationOffsetHours: 0,
    };
    saveProgress(newProgress);
    setSavedProgress(newProgress);
    setStep('tracker');
  };

  const handleToggleTask = (day: number, taskId: string, taskLabel?: string) => {
    if (!savedProgress) return;
    const prev = savedProgress.completedTasksByDay[day] ?? [];
    const exists = prev.includes(taskId);
    const nextDayTasks = exists
      ? prev.filter((id) => id !== taskId)
      : [...prev, taskId];

    const key = makeTaskKey(day, taskId);
    const nextSkipped = { ...(savedProgress.skippedTasksByKey ?? {}) };
    if (!exists && nextSkipped[key]) {
      delete nextSkipped[key];
    }

    const prevHistory = savedProgress.completionHistory ?? [];
    let nextHistory = prevHistory;
    if (exists) {
      nextHistory = prevHistory.filter((h) => h.key !== key);
    } else {
      const evaluated = evaluation?.tasks.find((t) => t.key === key);
      const completedAtIso = (
        evaluation?.simulatedNow ?? new Date()
      ).toISOString();
      nextHistory = [
        {
          key,
          day,
          taskId,
          taskLabel: taskLabel ?? evaluated?.taskLabel ?? taskId,
          completedAtIso,
          delayHours: Number((evaluated?.delayHours ?? 0).toFixed(1)),
        },
        ...prevHistory.filter((h) => h.key !== key),
      ];
    }

    const updated: PlantProgressState = {
      ...savedProgress,
      completedTasksByDay: {
        ...savedProgress.completedTasksByDay,
        [day]: nextDayTasks,
      },
      skippedTasksByKey: nextSkipped,
      completionHistory: nextHistory,
    };
    saveProgress(updated);
    setSavedProgress(updated);
  };

  const handleSkipTask = (
    day: number,
    taskId: string,
    taskLabel: string,
    reason: string
  ) => {
    if (!savedProgress) return;
    const key = makeTaskKey(day, taskId);
    const trimmed = reason.trim() || 'Dilewati oleh pengguna';
    const nextCompleted = (savedProgress.completedTasksByDay[day] ?? []).filter(
      (id) => id !== taskId
    );
    const updated: PlantProgressState = {
      ...savedProgress,
      completedTasksByDay: {
        ...savedProgress.completedTasksByDay,
        [day]: nextCompleted,
      },
      skippedTasksByKey: {
        ...(savedProgress.skippedTasksByKey ?? {}),
        [key]: {
          key,
          day,
          taskId,
          taskLabel,
          reason: trimmed,
          skippedAtIso: (evaluation?.simulatedNow ?? new Date()).toISOString(),
        },
      },
    };
    saveProgress(updated);
    setSavedProgress(updated);
  };

  const handleUnskipTask = (day: number, taskId: string) => {
    if (!savedProgress) return;
    const key = makeTaskKey(day, taskId);
    const nextSkipped = { ...(savedProgress.skippedTasksByKey ?? {}) };
    delete nextSkipped[key];
    const updated: PlantProgressState = {
      ...savedProgress,
      skippedTasksByKey: nextSkipped,
    };
    saveProgress(updated);
    setSavedProgress(updated);
  };

  const handleMarkNotificationRead = (notifId: string) => {
    if (!savedProgress) return;
    const prev = savedProgress.readNotificationIds ?? [];
    if (prev.includes(notifId)) return;
    const updated: PlantProgressState = {
      ...savedProgress,
      readNotificationIds: [...prev, notifId],
    };
    saveProgress(updated);
    setSavedProgress(updated);
  };

  const handleMarkAllNotificationsRead = () => {
    if (!savedProgress || !evaluation) return;
    const merged = Array.from(
      new Set([
        ...(savedProgress.readNotificationIds ?? []),
        ...evaluation.notifications.map((n) => n.id),
      ])
    );
    const updated: PlantProgressState = {
      ...savedProgress,
      readNotificationIds: merged,
    };
    saveProgress(updated);
    setSavedProgress(updated);
  };

  const handleOpenTaskFromNotification = (notif: SmartNotification) => {
    handleMarkNotificationRead(notif.id);
    setIsNotifOpen(false);
    setStep('tracker');
    setFocusRequest({
      day: notif.day,
      taskId: notif.taskId,
      nonce: Date.now(),
    });
  };

  const handleShiftSimulationHours = (deltaHours: number) => {
    if (!savedProgress) return;
    const current = savedProgress.simulationOffsetHours ?? 0;
    const updated: PlantProgressState = {
      ...savedProgress,
      simulationOffsetHours: Math.max(0, current + deltaHours),
    };
    saveProgress(updated);
    setSavedProgress(updated);
  };

  const handleResetSimulationTime = () => {
    if (!savedProgress) return;
    const updated: PlantProgressState = {
      ...savedProgress,
      simulationOffsetHours: 0,
    };
    saveProgress(updated);
    setSavedProgress(updated);
  };

  const handleReset = () => {
    clearProgress();
    setSavedProgress(null);
    setIsNotifOpen(false);
    setFocusRequest(null);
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

  const showTopNav =
    !showDetails && (stepNumber > 0 || (step === 'tracker' && savedProgress));

  return (
    <div className="app-shell">
      {showTopNav && (
        <header className="top-nav">
          <div className="top-nav__brand">
            <span className="top-nav__dot" aria-hidden="true" />
            <span>Petani Sawi</span>
          </div>

          {stepNumber > 0 ? (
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
          ) : (
            evaluation && (
              <button
                type="button"
                className="bell-btn"
                onClick={() => setIsNotifOpen(true)}
                aria-label={`Buka notifikasi (${evaluation.unreadCount} belum dibaca)`}
              >
                <BellIcon size={21} />
                {evaluation.unreadCount > 0 && (
                  <span className="bell-badge">{evaluation.unreadCount}</span>
                )}
              </button>
            )
          )}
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
          savedProgress && evaluation && (
            <TrackerScreen
              progress={savedProgress}
              evaluation={evaluation}
              focusRequest={focusRequest}
              combination={
                alternatives.find((a) => a.id === savedProgress.combinationId) ??
                activeCombination
              }
              guide={guide}
              onToggleTask={handleToggleTask}
              onSkipTask={handleSkipTask}
              onUnskipTask={handleUnskipTask}
              onShiftSimulationHours={handleShiftSimulationHours}
              onResetSimulationTime={handleResetSimulationTime}
              onReset={handleReset}
            />
          )
        )}
      </main>

      {evaluation && (
        <NotificationCenter
          isOpen={isNotifOpen}
          notifications={evaluation.notifications}
          unreadCount={evaluation.unreadCount}
          simulatedTimeLabel={evaluation.simulatedTimeLabel}
          onClose={() => setIsNotifOpen(false)}
          onOpenTask={handleOpenTaskFromNotification}
          onMarkRead={handleMarkNotificationRead}
          onMarkAllRead={handleMarkAllNotificationsRead}
        />
      )}
    </div>
  );
}

export default App;
