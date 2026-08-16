import { GardenState } from "../model/types";

/**
 * The only surface the app talks to for persistence. `load`/`save` are
 * async even though the current implementation (localStorage) is
 * synchronous under the hood — so a future Supabase-backed store is a
 * drop-in replacement with zero changes to callers.
 */
export interface Store {
  load(): Promise<GardenState | null>;
  save(state: GardenState): Promise<void>;
  /** Realtime sync comes later; every implementation may leave this a no-op. */
  subscribe?(cb: (state: GardenState) => void): () => void;
  /** Not part of the eventual sync contract, but every store needs a way to wipe its own data. */
  clear?(): Promise<void>;
}
