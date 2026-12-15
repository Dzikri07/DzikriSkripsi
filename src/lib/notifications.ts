import type {
  GuideData,
  PlantProgressState,
  SmartNotification,
  TaskCareType,
  TaskPriority,
  TaskUrgency,
} from '../types';

const JAKARTA_OFFSET_MS = 7 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;
const SCHEDULE_HOUR_WIB = 8;

export interface EvaluatedTask {
  key: string;
  day: number;
  taskId: string;
  taskLabel: string;
  phase: string;
  careType: TaskCareType;
  priority: TaskPriority;
  urgency: TaskUrgency;
  scheduledAtIso: string;
  delayHours: number;
  delayLabel: string;
  skipReason?: string;
}

export interface NotificationEvaluation {
  simulatedNow: Date;
  simulatedTimeLabel: string;
  currentHst: number;
  tasks: EvaluatedTask[];
  notifications: SmartNotification[];
  unreadCount: number;
}

export function makeTaskKey(day: number, taskId: string): string {
  return `day-${day}-${taskId}`;
}

export function getSimulatedNow(baseNow: Date, offsetHours = 0): Date {
  return new Date(baseNow.getTime() + offsetHours * 60 * 60 * 1000);
}

/**
 * Mengambil komponen tanggal (tahun, bulan, tanggal) dalam zona waktu Asia/Jakarta.
 */
function getJakartaYmd(date: Date): { year: number; month: number; day: number } {
  const shifted = new Date(date.getTime() + JAKARTA_OFFSET_MS);
  return {
    year: shifted.getUTCFullYear(),
    month: shifted.getUTCMonth(),
    day: shifted.getUTCDate(),
  };
}

/**
 * Membuat objek Date untuk pukul 08:00 WIB pada hari HST ke-n (1..28).
 */
export function getScheduledDateForHst(startDateIso: string, hstDay: number): Date {
  const start = new Date(startDateIso);
  const { year, month, day } = getJakartaYmd(start);
  const utcMs =
    Date.UTC(year, month, day + (hstDay - 1), SCHEDULE_HOUR_WIB, 0, 0) -
    JAKARTA_OFFSET_MS;
  return new Date(utcMs);
}

export function getJakartaHstDay(startDateIso: string, now: Date): number {
  const startYmd = getJakartaYmd(new Date(startDateIso));
  const nowYmd = getJakartaYmd(now);
  const startDayMs = Date.UTC(startYmd.year, startYmd.month, startYmd.day);
  const nowDayMs = Date.UTC(nowYmd.year, nowYmd.month, nowYmd.day);
  const diffDays = Math.floor((nowDayMs - startDayMs) / DAY_MS);
  return Math.min(28, Math.max(1, diffDays + 1));
}

export function formatJakartaTime(date: Date): string {
  try {
    return (
      new Intl.DateTimeFormat('id-ID', {
        timeZone: 'Asia/Jakarta',
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      }).format(date) + ' WIB'
    );
  } catch {
    return date.toISOString();
  }
}

export function inferCareMeta(
  taskId: string,
  taskLabel: string
): { careType: TaskCareType; priority: TaskPriority } {
  const text = `${taskId} ${taskLabel}`.toLowerCase();
  if (text.includes('panen') || text.includes('timbang')) {
    return { careType: 'panen', priority: 'tinggi' };
  }
  if (text.includes('nutrisi') || text.includes('larutan')) {
    return { careType: 'nutrisi', priority: 'tinggi' };
  }
  if (text.includes('air') || text.includes('sumbu')) {
    return { careType: 'air', priority: 'tinggi' };
  }
  if (text.includes('kuras') || text.includes('lumut')) {
    return { careType: 'kebersihan', priority: 'sedang' };
  }
  if (text.includes('hama') || text.includes('daun')) {
    return { careType: 'hama', priority: 'sedang' };
  }
  return { careType: 'cahaya', priority: 'rendah' };
}

export function formatDelayLabel(
  urgency: TaskUrgency,
  delayHours: number
): string {
  if (urgency === 'completed') return 'Selesai';
  if (urgency === 'skipped') return 'Dilewati';
  if (urgency === 'upcoming') {
    const hoursLeft = Math.max(1, Math.round(Math.abs(delayHours)));
    return hoursLeft >= 12 ? 'Jadwal besok' : `${hoursLeft} jam lagi`;
  }
  if (urgency === 'due') return 'Jadwal hari ini';

  const rounded = Math.max(1, Math.round(delayHours));
  if (rounded < 24) {
    return `Terlambat ${rounded} jam`;
  }
  const days = Math.floor(rounded / 24);
  const remHours = rounded % 24;
  return remHours > 0
    ? `Terlambat ${days} hari ${remHours} jam`
    : `Terlambat ${days} hari`;
}

function buildVariedMessage(params: {
  urgency: 'upcoming' | 'due' | 'overdue' | 'critical';
  hst: number;
  taskLabel: string;
  careType: TaskCareType;
  priority: TaskPriority;
  delayLabel: string;
}): { title: string; message: string } {
  const { urgency, hst, taskLabel, careType, priority, delayLabel } = params;
  const activity = taskLabel.charAt(0).toLowerCase() + taskLabel.slice(1);
  const priorityNote =
    priority === 'tinggi' ? ' (prioritas utama)' : '';

  if (urgency === 'upcoming') {
    const opener =
      careType === 'nutrisi'
        ? '🌱 Hei, petani! Besok waktunya menyiapkan pengecekan nutrisi.'
        : careType === 'panen'
        ? '🧺 Sebentar lagi panen! Siapkan jadwal panen sawimu.'
        : '🌱 Pengingat jadwal! Aktivitas perawatan sudah dekat.';
    return {
      title: `Jadwal Mendatang • HST ${hst}`,
      message: `${opener} Pada HST ${hst}, jangan lewatkan tugas ${activity}${priorityNote}.`,
    };
  }

  if (urgency === 'due') {
    const opener =
      careType === 'air'
        ? '💧 Saatnya cek air dan sumbu flanel!'
        : careType === 'nutrisi'
        ? '🌿 Saatnya merawat larutan nutrisi sawimu!'
        : '🌿 Waktunya merawat tanamanmu hari ini!';
    return {
      title: `Jadwal Hari Ini • HST ${hst}`,
      message: `${opener} Selesaikan tugas ${activity} untuk menjaga ritme HST ${hst}${priorityNote}.`,
    };
  }

  if (urgency === 'overdue') {
    return {
      title: `⚠️ Terlambat • HST ${hst}`,
      message: `Tanamanmu sudah memasuki HST ${hst}. Tugas "${taskLabel}" (${delayLabel.toLowerCase()}) belum diselesaikan. Yuk, segera cek instalasimu!`,
    };
  }

  return {
    title: `🚨 Perlu Tindakan Segera • HST ${hst}`,
    message: `Perawatan HST ${hst} untuk "${taskLabel}" sudah ${delayLabel.toLowerCase()} (>24 jam). Segera luangkan waktu sebentar untuk mengecek sawi kamu dan selesaikan tugas yang tertunda!`,
  };
}

/**
 * Mengevaluasi status seluruh task & menghasilkan daftar notifikasi bertingkat
 * tanpa duplikasi. Murni & dapat dipanggil ulang setiap waktu simulasi berubah.
 */
export function evaluateTasksAndNotifications(params: {
  progress: PlantProgressState;
  guide: GuideData;
  baseNow?: Date;
  offsetHours?: number;
}): NotificationEvaluation {
  const baseNow = params.baseNow ?? new Date();
  const offsetHours =
    params.offsetHours ?? params.progress.simulationOffsetHours ?? 0;
  const simulatedNow = getSimulatedNow(baseNow, offsetHours);
  const currentHst = getJakartaHstDay(params.progress.startDateIso, simulatedNow);
  const readSet = new Set(params.progress.readNotificationIds ?? []);
  const skippedMap = params.progress.skippedTasksByKey ?? {};

  const evaluatedTasks: EvaluatedTask[] = [];
  const notificationsMap = new Map<string, SmartNotification>();

  // Evaluasi hari ke-1 sampai besok (maksimal hari ke-28)
  const maxDayToCheck = Math.min(28, currentHst + 1);

  for (let day = 1; day <= maxDayToCheck; day++) {
    const template =
      params.guide.dailySchedule.find(
        (s) => day >= s.dayStart && day <= s.dayEnd
      ) ?? params.guide.dailySchedule[0];

    if (!template) continue;

    const scheduledAt = getScheduledDateForHst(params.progress.startDateIso, day);
    const diffHours =
      (simulatedNow.getTime() - scheduledAt.getTime()) / (60 * 60 * 1000);
    const doneIds = params.progress.completedTasksByDay[day] ?? [];

    for (const task of template.tasks) {
      const key = makeTaskKey(day, task.id);
      const { careType, priority } = inferCareMeta(task.id, task.label);
      const isCompleted = doneIds.includes(task.id);
      const skipped = skippedMap[key];

      let urgency: TaskUrgency;
      if (isCompleted) {
        urgency = 'completed';
      } else if (skipped) {
        urgency = 'skipped';
      } else if (diffHours < 0) {
        if (diffHours < -36) {
          continue;
        }
        urgency = 'upcoming';
      } else if (diffHours < 1) {
        urgency = 'due';
      } else if (diffHours <= 24) {
        urgency = 'overdue';
      } else {
        urgency = 'critical';
      }

      const delayHours = Math.max(0, diffHours);
      const delayLabel = formatDelayLabel(urgency, diffHours);

      evaluatedTasks.push({
        key,
        day,
        taskId: task.id,
        taskLabel: task.label,
        phase: template.phase,
        careType,
        priority,
        urgency,
        scheduledAtIso: scheduledAt.toISOString(),
        delayHours,
        delayLabel,
        skipReason: skipped?.reason,
      });

      // Task completed atau skipped tidak memunculkan notifikasi aktif
      if (urgency === 'completed' || urgency === 'skipped') {
        continue;
      }

      // Deduplikasi berdasarkan taskKey: setiap task aktif hanya 1 notifikasi
      if (!notificationsMap.has(key)) {
        const notifId = `notif-${key}-${urgency}`;
        const { title, message } = buildVariedMessage({
          urgency,
          hst: day,
          taskLabel: task.label,
          careType,
          priority,
          delayLabel,
        });

        notificationsMap.set(key, {
          id: notifId,
          taskKey: key,
          day,
          taskId: task.id,
          taskLabel: task.label,
          careType,
          priority,
          phase: template.phase,
          urgency,
          scheduledAtIso: scheduledAt.toISOString(),
          delayHours,
          delayLabel,
          title,
          message,
          isRead: readSet.has(notifId),
        });
      }
    }
  }

  const urgencyRank: Record<SmartNotification['urgency'], number> = {
    critical: 0,
    overdue: 1,
    due: 2,
    upcoming: 3,
  };

  const notifications = Array.from(notificationsMap.values()).sort(
    (a, b) =>
      urgencyRank[a.urgency] - urgencyRank[b.urgency] || a.day - b.day
  );

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return {
    simulatedNow,
    simulatedTimeLabel: formatJakartaTime(simulatedNow),
    currentHst,
    tasks: evaluatedTasks,
    notifications,
    unreadCount,
  };
}
