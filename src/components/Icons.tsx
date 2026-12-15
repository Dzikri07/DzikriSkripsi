export function WalletIcon({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <rect x="6" y="12" width="36" height="26" rx="6" fill="#d97706" />
      <rect x="8" y="10" width="30" height="8" rx="4" fill="#f59e0b" />
      <rect x="28" y="21" width="16" height="10" rx="4" fill="#92400e" />
      <circle cx="34" cy="26" r="2.5" fill="#fde047" />
    </svg>
  );
}

export function MapPinIcon({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <path
        d="M24 6C16.8 6 11 11.8 11 19c0 9.8 13 23 13 23s13-13.2 13-23c0-7.2-5.8-13-13-13z"
        fill="#0ea5e9"
      />
      <circle cx="24" cy="19" r="5.5" fill="#ffffff" />
    </svg>
  );
}

export function TrophyIcon({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <path d="M14 10h20v11c0 6.5-4.5 11-10 11s-10-4.5-10-11V10z" fill="#eab308" />
      <path
        d="M14 13H9c0 6 2.5 9 5 9M34 13h5c0 6-2.5 9-5 9"
        fill="none"
        stroke="#ca8a04"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <rect x="21" y="31" width="6" height="7" fill="#ca8a04" />
      <rect x="15" y="38" width="18" height="4" rx="2" fill="#a16207" />
    </svg>
  );
}

export function LeafBadgeIcon({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <path
        d="M26 6C14 6 7 13 7 24c11 0 19-7 19-18z"
        fill="#22c55e"
      />
      <path
        d="M7 25c4-5 9-9 15-12"
        fill="none"
        stroke="#dcfce7"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function BellIcon({ size = 22 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </svg>
  );
}

export function CareTypeIcon({
  type,
  size = 18,
}: {
  type: 'nutrisi' | 'air' | 'kebersihan' | 'hama' | 'cahaya' | 'panen';
  size?: number;
}) {
  if (type === 'air') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M12 2.5C12 2.5 6 10 6 14.5a6 6 0 0 0 12 0C18 10 12 2.5 12 2.5z"
          fill="#0ea5e9"
        />
      </svg>
    );
  }
  if (type === 'nutrisi') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M9 3h6v3l3 5v8a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-8l3-5V3z"
          fill="#22c55e"
        />
        <rect x="8" y="2" width="8" height="2.5" rx="1" fill="#15803d" />
      </svg>
    );
  }
  if (type === 'kebersihan') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="9" fill="#06b6d4" opacity="0.2" />
        <path
          d="M8 14l4-8 4 8H8z"
          fill="#0284c7"
        />
      </svg>
    );
  }
  if (type === 'hama') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="8" fill="#f59e0b" opacity="0.22" />
        <path
          d="M12 7v5m0 4h.01"
          stroke="#d97706"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  if (type === 'panen') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M4 10h16l-2 9H6l-2-9z"
          fill="#eab308"
        />
        <path
          d="M8 10V7a4 4 0 0 1 8 0v3"
          fill="none"
          stroke="#a16207"
          strokeWidth="2"
        />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="5" fill="#eab308" />
      <path
        d="M12 2v2m0 16v2M2 12h2m16 0h2"
        stroke="#eab308"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}
