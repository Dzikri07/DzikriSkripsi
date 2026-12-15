import { useMemo, useState } from 'react';
import { Farmer } from '../components/Farmer';
import { LeafBadgeIcon } from '../components/Icons';
import { SawiGrowthStage } from '../components/SawiGrowthStage';
import { SpeechBubble } from '../components/SpeechBubble';
import { formatNumber, getCurrentPlantDay } from '../lib/format';
import type {
  AlternativeRecord,
  FarmerPose,
  GuideData,
  GuideSection,
  PlantProgressState,
} from '../types';

interface TrackerScreenProps {
  progress: PlantProgressState;
  combination: AlternativeRecord;
  guide: GuideData;
  onToggleTask: (day: number, taskId: string) => void;
  onReset: () => void;
}

export function TrackerScreen({
  progress,
  combination,
  guide,
  onToggleTask,
  onReset,
}: TrackerScreenProps) {
  const realDay = getCurrentPlantDay(progress.startDateIso);
  const [selectedDay, setSelectedDay] = useState(realDay);
  const [activeTab, setActiveTab] = useState<'progres' | 'panduan'>('progres');
  const [activeGuideId, setActiveGuideId] =
    useState<GuideSection['id']>('perakitan');

  const scheduleForDay = useMemo(() => {
    return (
      guide.dailySchedule.find(
        (s) => selectedDay >= s.dayStart && selectedDay <= s.dayEnd
      ) ?? guide.dailySchedule[0]
    );
  }, [guide.dailySchedule, selectedDay]);

  const completedToday = progress.completedTasksByDay[selectedDay] ?? [];
  const allDoneToday =
    scheduleForDay.tasks.length > 0 &&
    scheduleForDay.tasks.every((t) => completedToday.includes(t.id));

  const farmerPose: FarmerPose = allDoneToday
    ? selectedDay === 28
      ? 'glow'
      : 'laugh'
    : 'wave';

  const farmerMessage = allDoneToday
    ? selectedDay === 28
      ? 'Hore! Semua tugas panen hari ke-28 beres. Selamat menikmati sawi segar!'
      : 'Mantap! Semua tugas hari ini sudah selesai. Sawi makin sehat!'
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
            {progress.plantCount} tanaman • Hari ke-{realDay} dari 28 HST
          </p>
        </div>
        <button type="button" className="btn btn--danger-outline" onClick={onReset}>
          Mulai ulang
        </button>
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
                const checked = completedToday.includes(task.id);
                return (
                  <li key={task.id}>
                    <label className={`task-item ${checked ? 'task-item--done' : ''}`}>
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => onToggleTask(selectedDay, task.id)}
                      />
                      <span>{task.label}</span>
                    </label>
                  </li>
                );
              })}
            </ul>
          </div>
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
