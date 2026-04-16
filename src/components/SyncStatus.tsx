import type { SyncProgress } from "../lib/tauri";

interface Props {
  progress: SyncProgress | null;
  syncing: boolean;
}

export default function SyncStatus({ progress, syncing }: Props) {
  if (!syncing || !progress) return null;

  const pct = Math.round((progress.current / progress.total) * 100);

  return (
    <div
      style={{
        position: "absolute",
        bottom: 16,
        left: 16,
        padding: "8px 14px",
        background: "rgba(26, 32, 44, 0.95)",
        border: "1px solid rgba(99, 179, 237, 0.3)",
        borderRadius: 8,
        fontFamily: "'SF Mono', 'Fira Code', monospace",
        fontSize: 11,
        color: "#A0AEC0",
        zIndex: 10,
        maxWidth: 300,
      }}
    >
      <div style={{ color: "#63b3ed", marginBottom: 4 }}>
        Syncing repos... {progress.current}/{progress.total}
      </div>
      <div
        style={{
          height: 3,
          background: "#2D3748",
          borderRadius: 2,
          overflow: "hidden",
          marginBottom: 4,
        }}
      >
        <div
          style={{
            height: "100%",
            width: `${pct}%`,
            background: "#63b3ed",
            transition: "width 0.3s",
          }}
        />
      </div>
      <div style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
        {progress.repo_name}
      </div>
    </div>
  );
}
