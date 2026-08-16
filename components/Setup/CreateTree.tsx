"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createGarden } from "@/lib/model";
import { isSupabaseConfigured, SupabaseStore } from "@/lib/store";
import { Header } from "../Chrome/Header";
import { SetupScreen } from "./SetupScreen";

export function CreateTree() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handlePlant(text: string) {
    setPending(true);
    setError(null);
    try {
      const treeId = crypto.randomUUID();
      const garden = createGarden(text);
      await new SupabaseStore(treeId).save(garden);
      router.push(`/t/${treeId}`);
    } catch {
      setError("Couldn't reach the garden — check your connection and try again.");
      setPending(false);
    }
  }

  if (!isSupabaseConfigured()) {
    return (
      <div id="app-root">
        <Header hasRoot={false} onSettings={() => {}} />
        <main>
          <div className="view active">
            <div className="empty" style={{ paddingTop: "30vh" }}>
              <div className="big">Not connected yet</div>
              <div className="small">
                This garden needs Supabase configured before it can plant anything. Once
                NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are set, reload this page.
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div id="app-root">
      <Header hasRoot={false} onSettings={() => {}} />
      <main>
        <div className="view active">
          <SetupScreen onPlant={handlePlant} pending={pending} error={error} />
        </div>
      </main>
    </div>
  );
}
