export type NutrientCode = 'B0' | 'B1' | 'B2' | 'B3';
export type MediaCode = 'M0' | 'M1' | 'M2';
export type CombinationId = `${NutrientCode}${MediaCode}`;

export type WeightProfileKey = 'biaya' | 'pertumbuhan' | 'seimbang';
export type SelectionMode = 'murah' | 'terdekat' | 'terbaik';

export interface MaterialRequirement {
  id: string;
  name: string;
  amountPerPlant: number;
  unit: string;
  category: 'nutrisi' | 'media' | 'perlengkapan';
}

export interface AlternativeRecord {
  id: CombinationId;
  nutrientCode: NutrientCode;
  nutrientName: string;
  mediaCode: MediaCode;
  mediaName: string;
  label: string;
  /** C2: Tinggi tanaman umur 28 HST (cm) */
  heightCm: number;
  /** C3: Jumlah daun umur 28 HST (helai) */
  leafCount: number;
  /** C4: Panjang akar umur 28 HST (cm) */
  rootLengthCm: number;
  /** C5: Bobot basah bersih umur 28 HST (gram) */
  freshWeightG: number;
  materials: MaterialRequirement[];
  isDummy: true;
}

export interface RegionRecord {
  id: string;
  name: string;
  city: string;
  center: {
    lat: number;
    lng: number;
  };
  /** C1: Biaya per tanaman per siklus (Rupiah) untuk setiap kombinasi */
  costsPerPlant: Record<CombinationId, number>;
  isDummy: true;
}

export interface SellerRecord {
  id: string;
  regionId: string;
  sellerName: string;
  materialId: string;
  materialName: string;
  price: number;
  unit: string;
  link: string;
  distanceKm: number;
  isDummy: true;
}

export interface WeightProfile {
  key: WeightProfileKey;
  label: string;
  description: string;
  weights: {
    C1: number;
    C2: number;
    C3: number;
    C4: number;
    C5: number;
  };
  isDummy: true;
}

export interface GuideSection {
  id: 'perakitan' | 'takaran' | 'perawatan' | 'panen';
  title: string;
  summary: string;
  steps: string[];
  tips: string;
  isDummy: true;
}

export interface DailyTaskTemplate {
  dayStart: number;
  dayEnd: number;
  phase: string;
  tasks: {
    id: string;
    label: string;
  }[];
  farmerMessage: string;
  isDummy: true;
}

export interface GuideData {
  sections: GuideSection[];
  dailySchedule: DailyTaskTemplate[];
  isDummy: true;
}

export type FarmerPose =
  | 'idle'
  | 'wave'
  | 'think'
  | 'wallet'
  | 'walk'
  | 'binocular'
  | 'jump'
  | 'glow'
  | 'ready'
  | 'laugh';

export type TaskUrgency =
  | 'upcoming'
  | 'due'
  | 'overdue'
  | 'critical'
  | 'completed'
  | 'skipped';

export type TaskPriority = 'tinggi' | 'sedang' | 'rendah';

export type TaskCareType =
  | 'nutrisi'
  | 'air'
  | 'kebersihan'
  | 'hama'
  | 'cahaya'
  | 'panen';

export interface TaskCompletionRecord {
  key: string;
  day: number;
  taskId: string;
  taskLabel: string;
  completedAtIso: string;
  delayHours: number;
}

export interface SkippedTaskRecord {
  key: string;
  day: number;
  taskId: string;
  taskLabel: string;
  reason: string;
  skippedAtIso: string;
}

export interface SmartNotification {
  id: string;
  taskKey: string;
  day: number;
  taskId: string;
  taskLabel: string;
  careType: TaskCareType;
  priority: TaskPriority;
  phase: string;
  urgency: 'upcoming' | 'due' | 'overdue' | 'critical';
  scheduledAtIso: string;
  delayHours: number;
  delayLabel: string;
  title: string;
  message: string;
  isRead: boolean;
}

export interface PlantProgressState {
  startDateIso: string;
  combinationId: CombinationId;
  plantCount: number;
  mode: SelectionMode;
  regionId: string;
  completedTasksByDay: Record<number, string[]>;
  readNotificationIds?: string[];
  skippedTasksByKey?: Record<string, SkippedTaskRecord>;
  completionHistory?: TaskCompletionRecord[];
  simulationOffsetHours?: number;
}
