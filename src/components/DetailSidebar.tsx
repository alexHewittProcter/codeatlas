interface Props {
  nodeData: Record<string, unknown> | null;
  onClose: () => void;
}

export default function DetailSidebar({ nodeData, onClose }: Props) {
  if (!nodeData) return null;

  return (
    <div
      style={{
        position: "absolute",
        top: 40,
        right: 0,
        bottom: 0,
        width: 280,
        background: "rgba(26, 32, 44, 0.95)",
        backdropFilter: "blur(8px)",
        borderLeft: "1px solid rgba(255,255,255,0.06)",
        padding: 16,
        overflowY: "auto",
        zIndex: 10,
        fontFamily: "'SF Mono', 'Fira Code', monospace",
        fontSize: 12,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
        <span style={{ color: "#63b3ed", fontWeight: "bold" }}>File Details</span>
        <span
          onClick={onClose}
          style={{ color: "#718096", cursor: "pointer", userSelect: "none" }}
        >
          ✕
        </span>
      </div>

      <div style={{ marginBottom: 12 }}>
        <div style={{ color: "#718096", fontSize: 10, marginBottom: 2 }}>PATH</div>
        <div style={{ color: "#E2E8F0", wordBreak: "break-all" }}>
          {String(nodeData.fullPath ?? "")}
        </div>
      </div>

      {typeof nodeData.language === "string" && (
        <div style={{ marginBottom: 12 }}>
          <div style={{ color: "#718096", fontSize: 10, marginBottom: 2 }}>LANGUAGE</div>
          <div style={{ color: "#68d391" }}>{String(nodeData.language)}</div>
        </div>
      )}

      {nodeData.sizeBytes != null && (
        <div style={{ marginBottom: 12 }}>
          <div style={{ color: "#718096", fontSize: 10, marginBottom: 2 }}>SIZE</div>
          <div style={{ color: "#E2E8F0" }}>
            {formatBytes(nodeData.sizeBytes as number)}
          </div>
        </div>
      )}

      {Array.isArray(nodeData.importedNames) && (nodeData.importedNames as string[]).length > 0 && (
        <div style={{ marginBottom: 12 }}>
          <div style={{ color: "#718096", fontSize: 10, marginBottom: 2 }}>IMPORTS</div>
          {(nodeData.importedNames as string[]).map((name) => (
            <div key={name} style={{ color: "#F6E05E", fontSize: 11 }}>
              {name}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
