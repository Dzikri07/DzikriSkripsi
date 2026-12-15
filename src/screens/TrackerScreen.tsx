import { useEffect, useMemo, useState } from 'react';
import { Farmer } from '../components/Farmer';
import { CareTypeIcon, LeafBadgeIcon } from '../components/Icons';
import { SawiGrowthStage } from '../components/SawiGrowthStage';
import { SpeechBubble } from '../components/SpeechBubble';
import { formatNumber } from '../lib/format';
import {
  formatJakartaTime,
  inferCareMeta,
  makeTaskKey,
  type NotificationEvaluation,
} from '../lib/notifications';
import type {
  AlternativeRecord,
  FarmerPose,
  GuideData,
  GuideSection,
  PlantProgressState,
  TaskUrgency,
} from '../types';

interface TrackerScreenProps {
  progress: PlantProgressState;
  evaluation: NotificationEvaluation;
  focusRequest: { day: number; taskId: string; nonce: number } | null;
  combination: AlternativeRecord;
  guide: GuideData;
  onToggleTask: (day: number, taskId: string, taskLabel?: string) => void;
  onSkipTask: (
    day: number,
    taskId: string,
    taskLabel: string,
    reason: string
  ) => void;
  onUnskipTask: (day: number, taskId: string) => void;
  onShiftSimulationHours: (deltaHours: number) => void;
  onResetSimulationTime: () => void;
  onReset: () => void;
}

const URGENCY_LABELS: Record<TaskUrgency, string> = {
  upcoming: 'Akan Datang',
  due: 'Hari Ini',
  overdue: 'Terlambat',
  critical: 'Kritis >24j',
  completed: 'Selesai',
  skipped: 'Dilewati',
};

export function TrackerScreen({
  progress,
  evaluation,
  focusRequest,
  combination,
  guide,
  onToggleTask,
  onSkipTask,
  onUnskipTask,
  onShiftSimulationHours,
  onResetSimulationTime,
  onReset,
}: TrackerScreenProps) {
  const realDay = evaluation.currentHst;
  const [selectedDay, setSelectedDay] = useState(realDay);
  const [activeTab, setActiveTab] = useState<'progres' | 'panduan'>('progres');
  const [activeGuideId, setActiveGuideId] =
    useState<GuideSection['id']>('perakitan');
  const [highlightedTaskKey, setHighlightedTaskKey] = useState<string | null>(
    null
  );
  const [skippingTaskKey, setSkippingTaskKey] = useState<string | null>(null);
  const [skipReasonInput, setSkipReasonInput] = useState('');
  const [showSimPanel, setShowSimPanel] = useState(false);

  // Sinkronkan ketika user mengklik "Buka Task" dari Notification Center
  useEffect(() => {
    if (!focusRequest) return;
    setActiveTab('progres');
    setSelectedDay(focusRequest.day);
    const key = makeTaskKey(focusRequest.day, focusRequest.taskId);
    setHighlightedTaskKey(key);
    const t = window.setTimeout(() => setHighlightedTaskKey(null), 3200);
    return () => window.clearTimeout(t);
  }, [focusRequest]);

  const scheduleForDay = useMemo(() => {
    return (
      guide.dailySchedule.find(
        (s) => selectedDay >= s.dayStart && selectedDay <= s.dayEnd
      ) ?? guide.dailySchedule[0]
    );
  }, [guide.dailySchedule, selectedDay]);

  const completedToday = progress.completedTasksByDay[selectedDay] ?? [];
  const skippedMap = progress.skippedTasksByKey ?? {};

  const allDoneToday =
    scheduleForDay.tasks.length > 0 &&
    scheduleForDay.tasks.every(
      (t) =>
        completedToday.includes(t.id) ||
        Boolean(skippedMap[makeTaskKey(selectedDay, t.id)])
    );

  const hasCriticalOrOverdue = evaluation.notifications.some(
    (n) => n.urgency === 'critical' || n.urgency === 'overdue'
  );

  const farmerPose: FarmerPose = allDoneToday
    ? selectedDay === 28
      ? 'glow'
      : 'laugh'
    : hasCriticalOrOverdue
    ? 'ready'
    : 'wave';

  const farmerMessage = allDoneToday
    ? selectedDay === 28
      ? 'Hore! Semua tugas panen hari ke-28 beres. Selamat menikmati sawi segar!'
      : 'Mantap! Semua tugas hari ini sudah selesai. Sawi makin sehat!'
    : hasCriticalOrOverdue
    ? 'Ada tugas perawatan yang lewat jadwal nih! Cek notifikasi atau daftar tugas ya.'
    : scheduleForDay.farmerMessage;

  const activeGuide =
    guide.sections.find((s) => s.id === activeGuideId) ?? guide.sections[0];

  const milestoneConfig = useMemo(() => {
    const map: Record<
      1 | 7 | 14 | 21 | 28,
      { label: string; desc: string; heightRatio: number; weightRatio: number }
    > = {
      1: {
        label: 'Hari ke-1 • Bibit Awal',
        desc: 'Bibit baru pindah tanam ke netpot sistem wick.',
        heightRatio: 0.14,
        weightRatio: 0.03,
      },
      7: {
        label: 'Hari ke-7 • Minggu 1',
        desc: 'Daun sejati mulai mekar dan akar menyentuh sumbu.',
        heightRatio: 0.3,
        weightRatio: 0.14,
      },
      14: {
        label: 'Hari ke-14 • Minggu 2',
        desc: 'Fase vegetatif aktif, roset daun mulai melebar.',
        heightRatio: 0.56,
        weightRatio: 0.4,
      },
      21: {
        label: 'Hari ke-21 • Minggu 3',
        desc: 'Daun lebar dan padat, serapan nutrisi meningkat.',
        heightRatio: 0.82,
        weightRatio: 0.72,
      },
      28: {
        label: 'Hari ke-28 • Siap Panen',
        desc: 'Sawi samhong rimbun dan mencapai bobot panen optimal.',
        heightRatio: 1.0,
        weightRatio: 1.0,
      },
    };
    if (
      selectedDay === 1 ||
      selectedDay === 7 ||
      selectedDay === 14 ||
      selectedDay === 21 ||
      selectedDay === 28
    ) {
      const cfg = map[selectedDay];
      return {
        day: selectedDay as 1 | 7 | 14 | 21 | 28,
        ...cfg,
        estHeightCm: Math.max(2.5, combination.heightCm * cfg.heightRatio),
        estWeightG: Math.max(1.5, combination.freshWeightG * cfg.weightRatio),
      };
    }
    return null;
  }, [selectedDay, combination.heightCm, combination.freshWeightG]);

  const offsetHours = progress.simulationOffsetHours ?? 0;
  const completionHistory = progress.completionHistory ?? [];
  const skippedList = Object.values(skippedMap);

  return (
    <section className="screen">
      <div className="tracker-header">
        <div>
          <span className="combo-pill">
            <LeafBadgeIcon size={18} />
            {combination.label}
          </span>
          <h1 className="page-heading">Perkembangan Tanaman</h1>
          <p className="helper-text">
            {progress.plantCount} tanaman • HST ke-{realDay} dari 28
          </p>
        </div>
        <button type="button" className="btn btn--danger-outline" onClick={onReset}>
          Mulai ulang
        </button>
      </div>

      {/* Kontrol Simulasi Waktu Prototype (Demo) */}
      <div className="sim-bar">
        <button
          type="button"
          className="sim-bar__toggle"
          onClick={() => setShowSimPanel((v) => !v)}
          aria-expanded={showSimPanel}
        >
          <span>
            Simulasi Waktu: <strong>{evaluation.simulatedTimeLabel}</strong>
            {offsetHours > 0 ? ` (+${offsetHours} jam)` : ''}
          </span>
          <span className="sim-bar__pill">
            {showSimPanel ? 'Tutup' : 'Atur Waktu'}
          </span>
        </button>

        {showSimPanel && (
          <div className="sim-bar__controls">
            <p className="helper-text" style={{ marginTop: 0, marginBottom: 8 }}>
              Kontrol demo untuk menguji notifikasi bertingkat (tidak mengubah jam perangkat):
            </p>
            <div className="sim-btn-row">
              <button
                type="button"
                className="pill-btn"
                onClick={() => onShiftSimulationHours(1)}
              >
                +1 Jam
              </button>
              <button
                type="button"
                className="pill-btn"
                onClick={() => onShiftSimulationHours(24)}
              >
                +24 Jam
              </button>
              <button
                type="button"
                className="pill-btn"
                onClick={() => onShiftSimulationHours(48)}
              >
                +48 Jam
              </button>
              <button
                type="button"
                className="pill-btn pill-btn--reset"
                onClick={onResetSimulationTime}
                disabled={offsetHours === 0}
              >
                Normal
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="farmer-dialogue">
        <Farmer pose={farmerPose} size={124} />
        <SpeechBubble text={farmerMessage} tail="left" />
      </div>

      <div className="tab-bar" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'progres'}
          className={`tab-btn ${activeTab === 'progres' ? 'tab-btn--active' : ''}`}
          onClick={() => setActiveTab('progres')}
        >
          Jalur 28 Hari
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'panduan'}
          className={`tab-btn ${activeTab === 'panduan' ? 'tab-btn--active' : ''}`}
          onClick={() => setActiveTab('panduan')}
        >
          Panduan Wick
        </button>
      </div>

      {activeTab === 'progres' ? (
        <>
          <div className="card">
            <div className="path-header">
              <h2 className="section-title" style={{ marginBottom: 0 }}>
                Jalur Pertumbuhan (1–28 HST)
              </h2>
              <span className="path-progress-text">
                {
                  Array.from({ length: 28 }, (_, i) => i + 1).filter((d) => {
                    const tmpl = guide.dailySchedule.find(
                      (s) => d >= s.dayStart && d <= s.dayEnd
                    );
                    const doneIds = progress.completedTasksByDay[d] ?? [];
                    return (
                      tmpl &&
                      tmpl.tasks.length > 0 &&
                      tmpl.tasks.every((t) => doneIds.includes(t.id))
                    );
                  }).length
                }
                /28 hari
              </span>
            </div>

            <div className="weeks-stack" aria-label="Jalur hari 1 sampai 28">
              {[
                { week: 1, label: 'Minggu 1 • Adaptasi', start: 1, end: 7 },
                { week: 2, label: 'Minggu 2 • Vegetatif', start: 8, end: 14 },
                { week: 3, label: 'Minggu 3 • Pembesaran', start: 15, end: 21 },
                { week: 4, label: 'Minggu 4 • Siap Panen', start: 22, end: 28 },
              ].map((w) => (
                <div key={w.week} className="week-group">
                  <div className="week-group__label">{w.label}</div>
                  <div className="path-grid">
                    {Array.from({ length: 7 }, (_, idx) => {
                      const day = w.start + idx;
                      const tmpl = guide.dailySchedule.find(
                        (s) => day >= s.dayStart && day <= s.dayEnd
                      );
                      const doneIds = progress.completedTasksByDay[day] ?? [];
                      const isDayDone =
                        tmpl &&
                        tmpl.tasks.length > 0 &&
                        tmpl.tasks.every((t) => doneIds.includes(t.id));
                      const isCurrent = day === realDay;
                      const isSelected = day === selectedDay;
                      const isMilestone =
                        day === 1 ||
                        day === 7 ||
                        day === 14 ||
                        day === 21 ||
                        day === 28;

                      return (
                        <button
                          key={day}
                          type="button"
                          onClick={() => setSelectedDay(day)}
                          className={[
                            'path-node',
                            isDayDone ? 'path-node--done' : '',
                            isCurrent ? 'path-node--current' : '',
                            isSelected ? 'path-node--selected' : '',
                            isMilestone ? 'path-node--milestone' : '',
                            day === 28 ? 'path-node--harvest' : '',
                          ]
                            .filter(Boolean)
                            .join(' ')}
                          aria-label={`Hari ke-${day}${isDayDone ? ', selesai' : ''}`}
                        >
                          <span>{day}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {milestoneConfig && (
            <div className="card milestone-spotlight">
              <div className="milestone-spotlight__visual">
                <SawiGrowthStage stage={milestoneConfig.day} size={108} />
              </div>
              <div className="milestone-spotlight__info">
                <span className="phase-badge">{milestoneConfig.label}</span>
                <p className="helper-text" style={{ marginTop: 0, marginBottom: 10 }}>
                  {milestoneConfig.desc}
                </p>
                <div className="metrics-grid">
                  <div className="metric-item">
                    <span>Perkiraan Tinggi</span>
                    <strong>~{formatNumber(milestoneConfig.estHeightCm)} cm</strong>
                  </div>
                  <div className="metric-item">
                    <span>Perkiraan Berat</span>
                    <strong>~{formatNumber(milestoneConfig.estWeightG)} g/tanaman</strong>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="card">
            <div className="task-header">
              <div>
                <span className="phase-badge">{scheduleForDay.phase}</span>
                <h2 className="section-title">Tugas Hari ke-{selectedDay}</h2>
              </div>
            </div>

            <ul className="task-list">
              {scheduleForDay.tasks.map((task) => {
                const key = makeTaskKey(selectedDay, task.id);
                const checked = completedToday.includes(task.id);
                const skipped = skippedMap[key];
                const evalTask = evaluation.tasks.find((t) => t.key === key);
                const careMeta = inferCareMeta(task.id, task.label);
                const urgency: TaskUrgency = checked
                  ? 'completed'
                  : skipped
                  ? 'skipped'
                  : evalTask?.urgency ??
                    (selectedDay > realDay ? 'upcoming' : 'due');

                const isHighlighted = highlightedTaskKey === key;
                const isSkippingThis = skippingTaskKey === key;

                return (
                  <li key={task.id}>
                    <div
                      className={[
                        'task-card',
                        checked ? 'task-card--completed' : '',
                        skipped ? 'task-card--skipped' : '',
                        isHighlighted ? 'task-card--highlight' : '',
                      ]
                        .filter(Boolean)
                        .join(' ')}
                    >
                      <div className="task-card__top">
                        <label className="task-card__check">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() =>
                              onToggleTask(selectedDay, task.id, task.label)
                            }
                          />
                          <span className="task-card__icon">
                            <CareTypeIcon type={careMeta.careType} size={17} />
                          </span>
                          <span
                            className={`task-card__label ${
                              checked ? 'task-card__label--done' : ''
                            }`}
                          >
                            {task.label}
                          </span>
                        </label>
                        <span className={`urgency-badge urgency-badge--${urgency}`}>
                          {URGENCY_LABELS[urgency]}
                        </span>
                      </div>

                      {!checked && !skipped && evalTask && evalTask.delayHours >= 1 && (
                        <p className="task-delay-note">
                          Durasi keterlambatan: <strong>{evalTask.delayLabel}</strong>
                        </p>
                      )}

                      {skipped && (
                        <div className="task-skip-info">
                          <span>Alasan dilewati: {skipped.reason}</span>
                          <button
                            type="button"
                            className="link-btn"
                            onClick={() => onUnskipTask(selectedDay, task.id)}
                          >
                            Batalkan lewati
                          </button>
                        </div>
                      )}

                      {!checked && !skipped && !isSkippingThis && (
                        <div className="task-card__footer">
                          <button
                            type="button"
                            className="link-btn"
                            onClick={() => {
                              setSkippingTaskKey(key);
                              setSkipReasonInput('');
                            }}
                          >
                            Lewati dengan alasan
                          </button>
                        </div>
                      )}

                      {isSkippingThis && (
                        <form
                          className="skip-form"
                          onSubmit={(e) => {
                            e.preventDefault();
                            onSkipTask(
                              selectedDay,
                              task.id,
                              task.label,
                              skipReasonInput
                            );
                            setSkippingTaskKey(null);
                            setSkipReasonInput('');
                          }}
                        >
                          <input
                            type="text"
                            className="select-input"
                            placeholder="Alasan melewati tugas (mis. hujan/sudah dicek)"
                            value={skipReasonInput}
                            onChange={(e) => setSkipReasonInput(e.target.value)}
                            required
                          />
                          <div className="skip-form__actions">
                            <button
                              type="button"
                              className="pill-btn"
                              onClick={() => setSkippingTaskKey(null)}
                            >
                              Batal
                            </button>
                            <button
                              type="submit"
                              className="pill-btn pill-btn--active"
                            >
                              Simpan Alasan
                            </button>
                          </div>
                        </form>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          {(completionHistory.length > 0 || skippedList.length > 0) && (
            <div className="card">
              <h2 className="section-title">Riwayat Penyelesaian & Dilewati</h2>
              <ul className="history-list">
                {completionHistory.slice(0, 6).map((item) => (
                  <li key={item.key} className="history-item">
                    <div>
                      <strong>
                        HST {item.day} • {item.taskLabel}
                      </strong>
                      <span>
                        Selesai: {formatJakartaTime(new Date(item.completedAtIso))}
                        {item.delayHours >= 1
                          ? ` (terlambat ${item.delayHours} jam)`
                          : ''}
                      </span>
                    </div>
                    <span className="urgency-badge urgency-badge--completed">
                      Selesai
                    </span>
                  </li>
                ))}
                {skippedList.slice(0, 4).map((item) => (
                  <li key={item.key} className="history-item">
                    <div>
                      <strong>
                        HST {item.day} • {item.taskLabel}
                      </strong>
                      <span>Alasan: {item.reason}</span>
                    </div>
                    <span className="urgency-badge urgency-badge--skipped">
                      Dilewati
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      ) : (
        <div className="card">
          <div className="guide-subtabs">
            {guide.sections.map((sec) => (
              <button
                key={sec.id}
                type="button"
                className={`pill-btn ${
                  activeGuideId === sec.id ? 'pill-btn--active' : ''
                }`}
                onClick={() => setActiveGuideId(sec.id)}
              >
                {sec.title.replace('Sistem Wick', '').replace('Hari ke-28', '').trim()}
              </button>
            ))}
          </div>

          <div className="guide-content">
            <h2 className="section-title">{activeGuide.title}</h2>
            <p className="guide-summary">{activeGuide.summary}</p>
            <ol className="guide-steps">
              {activeGuide.steps.map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ol>
            <div className="guide-tip">
              <strong>Tips Petani:</strong> {activeGuide.tips}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
