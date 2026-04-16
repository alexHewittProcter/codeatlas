import type { RepoInfo } from "../lib/tauri";

interface Props {
  selectedRepo: RepoInfo | null;
  onGoBack: () => void;
}

export default function Breadcrumbs({ selectedRepo, onGoBack }: Props) {
  return (
    <div
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        height: 40,
        display: "flex",
        alignItems: "center",
        padding: "0 16px",
        background: "rgba(26, 32, 44, 0.9)",
        backdropFilter: "blur(8px)",
        borderBottom: "1px solid rgba(255,255,255,0.06)",
        zIndex: 10,
        fontFamily: "'SF Mono', 'Fira Code', monospace",
        fontSize: 12,
      }}
    >
      <span
        onClick={onGoBack}
        style={{
          color: "#63b3ed",
          cursor: "pointer",
          userSelect: "none",
        }}
      >
        Overview
      </span>
      {selectedRepo && (
        <>
          <span style={{ color: "#4A5568", margin: "0 8px" }}> › </span>
          <span style={{ color: "#68d391" }}>{selectedRepo.org}</span>
          <span style={{ color: "#4A5568", margin: "0 8px" }}> › </span>
          <span style={{ color: "#E2E8F0" }}>{selectedRepo.name}</span>
        </>
      )}
    </div>
  );
}
