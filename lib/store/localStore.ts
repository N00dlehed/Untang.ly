import { GardenState } from "../model/types";
import { ensureCurrentShape, migrateBonsaiBlob, migrateRawNode } from "../model/migration";
import { Store } from "./types";

const CURRENT_KEY = "untangly.garden.v1";
// Superseded storage keys from earlier passes of the app, migrated in place on first load.
const BONSAI_KEY = "untangly.bonsai.v1";
const LEGACY_KEY = "untangle.tree.v1";

function hasLocalStorage(): boolean {
  return typeof window !== "undefined" && !!window.localStorage;
}

function readJson(key: string): unknown | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function migrateLegacyData(): GardenState | null {
  const bonsaiBlob = readJson(BONSAI_KEY);
  if (bonsaiBlob) {
    const migrated = migrateBonsaiBlob(bonsaiBlob as Parameters<typeof migrateBonsaiBlob>[0]);
    if (migrated) {
      localStorage.removeItem(BONSAI_KEY);
      return migrated;
    }
  }
  const rawNode = readJson(LEGACY_KEY);
  if (rawNode) {
    const migrated = migrateRawNode(rawNode as Parameters<typeof migrateRawNode>[0]);
    if (migrated) {
      localStorage.removeItem(LEGACY_KEY);
      return migrated;
    }
  }
  return null;
}

export class LocalStore implements Store {
  async load(): Promise<GardenState | null> {
    if (!hasLocalStorage()) return null;

    const current = readJson(CURRENT_KEY);
    if (current) {
      const state = ensureCurrentShape(current as GardenState);
      return state;
    }

    const migrated = migrateLegacyData();
    if (migrated) {
      await this.save(migrated);
      return migrated;
    }

    return null;
  }

  async save(state: GardenState): Promise<void> {
    if (!hasLocalStorage()) return;
    try {
      localStorage.setItem(CURRENT_KEY, JSON.stringify(state));
    } catch {
      // storage full or unavailable (private browsing) — fail silently, matching prior behavior
    }
  }

  subscribe(_cb: (state: GardenState) => void): () => void {
    // realtime sync comes later
    return () => {};
  }

  async clear(): Promise<void> {
    if (!hasLocalStorage()) return;
    localStorage.removeItem(CURRENT_KEY);
  }
}
