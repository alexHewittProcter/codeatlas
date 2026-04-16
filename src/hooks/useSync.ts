import { useState, useEffect } from "react";
import { listen } from "@tauri-apps/api/event";
import type { SyncProgress } from "../lib/tauri";

export function useSync() {
  const [progress, setProgress] = useState<SyncProgress | null>(null);
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    const unlistenProgress = listen<SyncProgress>("sync-progress", (event) => {
      setProgress(event.payload);
      setSyncing(true);
    });

    const unlistenComplete = listen("sync-complete", () => {
      setProgress(null);
      setSyncing(false);
    });

    return () => {
      unlistenProgress.then((f) => f());
      unlistenComplete.then((f) => f());
    };
  }, []);

  return { progress, syncing };
}
