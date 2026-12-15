import type { PlantProgressState } from '../types';

const STORAGE_KEY = 'petani_sawi_progress_v1';

export function loadProgress(): PlantProgressState | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PlantProgressState;
    if (!parsed || !parsed.startDateIso || !parsed.combinationId) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function saveProgress(state: PlantProgressState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Abaikan jika storage penuh atau diblokir browser
  }
}

export function clearProgress(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Abaikan jika storage diblokir browser
  }
}
