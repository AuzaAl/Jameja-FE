/**
 * Lightweight `sessionStorage` helpers for persisting unsaved Admin create-drawer drafts.
 * Survives accidental drawer closes, navigation, and page refreshes within the same tab.
 */
export function readFormDraft<T extends object>(storageKey: string): Partial<T> | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(storageKey);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    return parsed && typeof parsed === "object" && !Array.isArray(parsed)
      ? (parsed as Partial<T>)
      : null;
  } catch {
    return null;
  }
}

export function writeFormDraft<T extends object>(storageKey: string, draft: T): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(storageKey, JSON.stringify(draft));
  } catch {
    // Ignore storage quota or private browsing restrictions.
  }
}

export function clearFormDraft(storageKey: string): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(storageKey);
  } catch {
    // Ignore storage errors.
  }
}
