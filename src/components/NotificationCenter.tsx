import { CareTypeIcon } from './Icons';
import { formatJakartaTime } from '../lib/notifications';
import type { SmartNotification } from '../types';

interface NotificationCenterProps {
  isOpen: boolean;
  notifications: SmartNotification[];
  unreadCount: number;
  simulatedTimeLabel: string;
  onClose: () => void;
  onOpenTask: (notification: SmartNotification) => void;
  onMarkRead: (notificationId: string) => void;
  onMarkAllRead: () => void;
}

const URGENCY_GROUPS: {
  key: SmartNotification['urgency'];
  label: string;
}[] = [
  { key: 'critical', label: 'Kritis (>24 Jam Terlambat)' },
  { key: 'overdue', label: 'Terlambat' },
  { key: 'due', label: 'Jadwal Hari Ini' },
  { key: 'upcoming', label: 'Akan Datang' },
];

export function NotificationCenter({
  isOpen,
  notifications,
  unreadCount,
  simulatedTimeLabel,
  onClose,
  onOpenTask,
  onMarkRead,
  onMarkAllRead,
}: NotificationCenterProps) {
  if (!isOpen) return null;

  return (
    <div
      className="notif-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Pusat Notifikasi Petani Sawi"
      onClick={onClose}
    >
      <div className="notif-panel" onClick={(e) => e.stopPropagation()}>
        <div className="notif-panel__header">
          <div>
            <h2 className="section-title" style={{ marginBottom: 2 }}>
              Pusat Notifikasi
            </h2>
            <p className="helper-text" style={{ marginTop: 0 }}>
              {simulatedTimeLabel} • {unreadCount} belum dibaca
            </p>
          </div>
          <button
            type="button"
            className="btn btn--ghost notif-close-btn"
            onClick={onClose}
            aria-label="Tutup notifikasi"
          >
            Tutup
          </button>
        </div>

        {unreadCount > 0 && (
          <div className="notif-panel__toolbar">
            <button
              type="button"
              className="pill-btn"
              onClick={onMarkAllRead}
            >
              Tandai semua dibaca
            </button>
          </div>
        )}

        <div className="notif-panel__body">
          {notifications.length === 0 ? (
            <div className="notif-empty">
              <p style={{ margin: '0 0 4px', fontWeight: 800 }}>
                Semua tugas aman terkendali!
              </p>
              <p className="helper-text" style={{ marginTop: 0 }}>
                Belum ada pengingat atau peringatan perawatan yang aktif saat ini.
              </p>
            </div>
          ) : (
            URGENCY_GROUPS.map((group) => {
              const items = notifications.filter((n) => n.urgency === group.key);
              if (items.length === 0) return null;

              return (
                <div key={group.key} className="notif-group">
                  <div className={`notif-group__title notif-group__title--${group.key}`}>
                    {group.label} ({items.length})
                  </div>

                  <div className="notif-list">
                    {items.map((n) => (
                      <article
                        key={n.id}
                        className={`notif-item notif-item--${n.urgency} ${
                          n.isRead ? 'notif-item--read' : ''
                        }`}
                      >
                        <div className="notif-item__top">
                          <span className="notif-item__icon">
                            <CareTypeIcon type={n.careType} size={18} />
                          </span>
                          <div className="notif-item__meta">
                            <strong>{n.title}</strong>
                            <span className="notif-time">
                              Jadwal: {formatJakartaTime(new Date(n.scheduledAtIso))}
                            </span>
                          </div>
                          <span className={`urgency-badge urgency-badge--${n.urgency}`}>
                            {n.delayLabel}
                          </span>
                        </div>

                        <p className="notif-item__msg">{n.message}</p>

                        <div className="notif-item__actions">
                          <button
                            type="button"
                            className="notif-action-btn notif-action-btn--primary"
                            onClick={() => onOpenTask(n)}
                          >
                            Buka Task
                          </button>
                          {!n.isRead && (
                            <button
                              type="button"
                              className="notif-action-btn"
                              onClick={() => onMarkRead(n.id)}
                            >
                              Tandai Dibaca
                            </button>
                          )}
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
