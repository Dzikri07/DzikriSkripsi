import { describe, expect, it } from 'vitest';
import guideJson from '../data/guide.json';
import type { GuideData, PlantProgressState } from '../types';
import {
  evaluateTasksAndNotifications,
  makeTaskKey,
} from './notifications';

const guide = guideJson as GuideData;

function createBaseProgress(startDateIso: string): PlantProgressState {
  return {
    startDateIso,
    combinationId: 'B0M0',
    plantCount: 6,
    mode: 'murah',
    regionId: 'kec-sukajadi',
    completedTasksByDay: {},
    readNotificationIds: [],
    skippedTasksByKey: {},
    completionHistory: [],
    simulationOffsetHours: 0,
  };
}

describe('Smart Notification & Task Reminder', () => {
  // Jadwal hari 1 jatuh tempo 2026-12-15 08:00 WIB (01:00 UTC)
  const startIso = '2026-12-15T01:00:00.000Z';

  it('1. Task belum waktunya dikerjakan -> status upcoming', () => {
    const progress = createBaseProgress(startIso);
    // 14 Des 2026 20:00 WIB (12 jam sebelum jadwal)
    const now = new Date('2026-12-14T13:00:00.000Z');
    const res = evaluateTasksAndNotifications({ progress, guide, baseNow: now });

    const day1Tasks = res.tasks.filter((t) => t.day === 1);
    expect(day1Tasks.every((t) => t.urgency === 'upcoming')).toBe(true);
    expect(res.notifications.some((n) => n.day === 1 && n.urgency === 'upcoming')).toBe(true);
  });

  it('2. Task tepat pada waktu jadwal -> status due', () => {
    const progress = createBaseProgress(startIso);
    // 15 Des 2026 08:00 WIB (01:00 UTC)
    const now = new Date('2026-12-15T01:00:00.000Z');
    const res = evaluateTasksAndNotifications({ progress, guide, baseNow: now });

    const day1Tasks = res.tasks.filter((t) => t.day === 1);
    expect(day1Tasks.every((t) => t.urgency === 'due')).toBe(true);
  });

  it('3. Task terlambat 1 jam -> status overdue', () => {
    const progress = createBaseProgress(startIso);
    const baseNow = new Date('2026-12-15T01:00:00.000Z');
    const res = evaluateTasksAndNotifications({
      progress,
      guide,
      baseNow,
      offsetHours: 1,
    });

    const day1Task = res.tasks.find((t) => t.day === 1)!;
    expect(day1Task.urgency).toBe('overdue');
    expect(day1Task.delayLabel).toContain('Terlambat 1 jam');
  });

  it('4. Task terlambat 24 jam -> status overdue', () => {
    const progress = createBaseProgress(startIso);
    const baseNow = new Date('2026-12-15T01:00:00.000Z');
    const res = evaluateTasksAndNotifications({
      progress,
      guide,
      baseNow,
      offsetHours: 24,
    });

    const day1Task = res.tasks.find((t) => t.day === 1)!;
    expect(day1Task.urgency).toBe('overdue');
    expect(day1Task.delayHours).toBe(24);
  });

  it('5. Task terlambat 48 jam -> status critical (>24 jam)', () => {
    const progress = createBaseProgress(startIso);
    const baseNow = new Date('2026-12-15T01:00:00.000Z');
    const res = evaluateTasksAndNotifications({
      progress,
      guide,
      baseNow,
      offsetHours: 48,
    });

    const day1Task = res.tasks.find((t) => t.day === 1)!;
    expect(day1Task.urgency).toBe('critical');
    expect(day1Task.delayHours).toBe(48);
  });

  it('6. Task diselesaikan setelah terlambat -> status completed & hilang dari notifikasi aktif', () => {
    const progress = createBaseProgress(startIso);
    progress.completedTasksByDay[1] = ['cek-sumbu'];
    const baseNow = new Date('2026-12-15T01:00:00.000Z');

    const res = evaluateTasksAndNotifications({
      progress,
      guide,
      baseNow,
      offsetHours: 48,
    });

    const completedTask = res.tasks.find(
      (t) => t.day === 1 && t.taskId === 'cek-sumbu'
    )!;
    expect(completedTask.urgency).toBe('completed');
    expect(
      res.notifications.some((n) => n.day === 1 && n.taskId === 'cek-sumbu')
    ).toBe(false);
  });

  it('7. Notifikasi dibaca tetapi task belum selesai -> badge berkurang, task tetap aktif', () => {
    const progress = createBaseProgress(startIso);
    const baseNow = new Date('2026-12-15T01:00:00.000Z');
    const first = evaluateTasksAndNotifications({
      progress,
      guide,
      baseNow,
      offsetHours: 1,
    });

    const targetNotif = first.notifications[0];
    progress.readNotificationIds = [targetNotif.id];

    const second = evaluateTasksAndNotifications({
      progress,
      guide,
      baseNow,
      offsetHours: 1,
    });

    expect(second.unreadCount).toBe(first.unreadCount - 1);
    const sameTask = second.tasks.find((t) => t.key === targetNotif.taskKey)!;
    expect(sameTask.urgency).toBe('overdue');
  });

  it('8. Task dilewati dengan alasan -> status skipped & tidak muncul di notifikasi aktif', () => {
    const progress = createBaseProgress(startIso);
    const key = makeTaskKey(1, 'teduh-awal');
    progress.skippedTasksByKey = {
      [key]: {
        key,
        day: 1,
        taskId: 'teduh-awal',
        taskLabel: 'Beri cahaya pagi lembut (hindari terik siang)',
        reason: 'Cuaca mendung seharian',
        skippedAtIso: '2026-12-15T05:00:00.000Z',
      },
    };
    const baseNow = new Date('2026-12-15T01:00:00.000Z');

    const res = evaluateTasksAndNotifications({
      progress,
      guide,
      baseNow,
      offsetHours: 24,
    });

    const skippedTask = res.tasks.find((t) => t.key === key)!;
    expect(skippedTask.urgency).toBe('skipped');
    expect(skippedTask.skipReason).toBe('Cuaca mendung seharian');
    expect(res.notifications.some((n) => n.taskKey === key)).toBe(false);
  });

  it('9. Tidak muncul notifikasi duplikat saat dievaluasi berulang kali', () => {
    const progress = createBaseProgress(startIso);
    const baseNow = new Date('2026-12-15T01:00:00.000Z');

    const r1 = evaluateTasksAndNotifications({ progress, guide, baseNow, offsetHours: 2 });
    const r2 = evaluateTasksAndNotifications({ progress, guide, baseNow, offsetHours: 2 });

    const keys = r2.notifications.map((n) => n.taskKey);
    expect(new Set(keys).size).toBe(keys.length);
    expect(r2.notifications.length).toBe(r1.notifications.length);
  });

  it('10. Status dan badge konsisten setelah serialisasi/deserialisasi JSON (localStorage)', () => {
    const progress = createBaseProgress(startIso);
    progress.simulationOffsetHours = 48;
    const baseNow = new Date('2026-12-15T01:00:00.000Z');

    const before = evaluateTasksAndNotifications({ progress, guide, baseNow });
    progress.readNotificationIds = [before.notifications[0].id];

    const restored = JSON.parse(JSON.stringify(progress)) as PlantProgressState;
    const after = evaluateTasksAndNotifications({
      progress: restored,
      guide,
      baseNow,
    });

    expect(after.unreadCount).toBe(before.unreadCount - 1);
    expect(after.notifications.length).toBe(before.notifications.length);
  });
});
