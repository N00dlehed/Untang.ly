import { createClient, RealtimeChannel, SupabaseClient } from "@supabase/supabase-js";
import { GardenState } from "../model/types";
import { Store } from "./types";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const SAVE_DEBOUNCE_MS = 400;

export function isSupabaseConfigured(): boolean {
  return !!SUPABASE_URL && !!SUPABASE_ANON_KEY;
}

let sharedClient: SupabaseClient | null = null;
function getClient(): SupabaseClient {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    throw new Error(
      "Supabase is not configured — NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY are missing. " +
        "Callers should check isSupabaseConfigured() before constructing a SupabaseStore."
    );
  }
  if (!sharedClient) sharedClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  return sharedClient;
}

interface TreeRow {
  id: string;
  state: GardenState;
  updated_at: string;
}

/**
 * One tree, one row, one JSONB blob — bound to a single treeId at
 * construction so `load`/`save`/`subscribe` keep the exact shape callers
 * already use against `Store`. There is no accounts/auth layer; the
 * treeId itself (an unguessable UUID from the /t/[id] URL) is what scopes
 * every request to the right row — see supabase/migrations/0001_trees.sql
 * for the RLS policies and the reasoning behind them.
 */
export class SupabaseStore implements Store {
  private treeId: string;
  private saveTimer: ReturnType<typeof setTimeout> | null = null;
  private pendingState: GardenState | null = null;
  private pendingSavers: Array<{ resolve: () => void; reject: (err: unknown) => void }> = [];

  constructor(treeId: string) {
    this.treeId = treeId;
  }

  async load(): Promise<GardenState | null> {
    const { data, error } = await getClient()
      .from("trees")
      .select("state")
      .eq("id", this.treeId)
      .maybeSingle<Pick<TreeRow, "state">>();
    if (error) throw error;
    return data ? data.state : null;
  }

  save(state: GardenState): Promise<void> {
    this.pendingState = state;
    if (this.saveTimer) clearTimeout(this.saveTimer);

    return new Promise<void>((resolve, reject) => {
      this.pendingSavers.push({ resolve, reject });
      this.saveTimer = setTimeout(() => {
        void this.flush();
      }, SAVE_DEBOUNCE_MS);
    });
  }

  private async flush(): Promise<void> {
    const state = this.pendingState;
    const savers = this.pendingSavers;
    this.pendingState = null;
    this.pendingSavers = [];
    this.saveTimer = null;
    if (!state) {
      savers.forEach((s) => s.resolve());
      return;
    }
    try {
      const { error } = await getClient()
        .from("trees")
        .upsert({ id: this.treeId, state, updated_at: new Date().toISOString() });
      if (error) throw error;
      savers.forEach((s) => s.resolve());
    } catch (err) {
      savers.forEach((s) => s.reject(err));
    }
  }

  subscribe(cb: (state: GardenState) => void): () => void {
    let channel: RealtimeChannel | null = getClient()
      .channel(`tree-${this.treeId}`)
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "trees", filter: `id=eq.${this.treeId}` },
        (payload) => {
          const row = payload.new as Partial<TreeRow>;
          if (row.state) cb(row.state);
        }
      )
      // A DELETE (the other device clearing the tree) isn't fed back through
      // cb — the Store interface has no "gone" signal, and the deleting
      // device already routes itself away locally. Kept simple on purpose.
      .subscribe();

    return () => {
      if (channel) {
        void getClient().removeChannel(channel);
        channel = null;
      }
    };
  }

  async clear(): Promise<void> {
    if (this.saveTimer) {
      clearTimeout(this.saveTimer);
      this.saveTimer = null;
      this.pendingState = null;
      this.pendingSavers.forEach((s) => s.resolve());
      this.pendingSavers = [];
    }
    const { error } = await getClient().from("trees").delete().eq("id", this.treeId);
    if (error) throw error;
  }
}
