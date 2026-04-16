import { useState, useEffect, useRef } from "react";

interface Props {
  items: { id: string; label: string; type: string }[];
  onSelect: (id: string) => void;
}

export default function SearchBar({ items, onSelect }: Props) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      }
      if (e.key === "Escape") {
        setOpen(false);
        setQuery("");
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  if (!open) return null;

  const filtered = query
    ? items
        .filter((item) =>
          item.label.toLowerCase().includes(query.toLowerCase()),
        )
        .slice(0, 20)
    : [];

  return (
    <div
      style={{
        position: "absolute",
        top: 60,
        left: "50%",
        transform: "translateX(-50%)",
        width: 400,
        maxHeight: 400,
        background: "rgba(26, 32, 44, 0.98)",
        border: "1px solid rgba(99, 179, 237, 0.3)",
        borderRadius: 8,
        overflow: "hidden",
        zIndex: 100,
        fontFamily: "'SF Mono', 'Fira Code', monospace",
      }}
    >
      <input
        ref={inputRef}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && filtered.length > 0) {
            onSelect(filtered[0].id);
            setOpen(false);
            setQuery("");
          }
        }}
        placeholder="Search repos and files..."
        style={{
          width: "100%",
          padding: "10px 14px",
          background: "transparent",
          border: "none",
          borderBottom: "1px solid rgba(255,255,255,0.06)",
          color: "#E2E8F0",
          fontSize: 13,
          outline: "none",
          fontFamily: "inherit",
        }}
      />
      <div style={{ maxHeight: 340, overflowY: "auto" }}>
        {filtered.map((item) => (
          <div
            key={item.id}
            onClick={() => {
              onSelect(item.id);
              setOpen(false);
              setQuery("");
            }}
            style={{
              padding: "8px 14px",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: 8,
              borderBottom: "1px solid rgba(255,255,255,0.03)",
            }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.background = "rgba(99, 179, 237, 0.1)")
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.background = "transparent")
            }
          >
            <span
              style={{
                color: item.type === "repo" ? "#63b3ed" : "#68d391",
                fontSize: 10,
                minWidth: 30,
              }}
            >
              {item.type === "repo" ? "REPO" : "FILE"}
            </span>
            <span style={{ color: "#E2E8F0", fontSize: 12 }}>
              {item.label}
            </span>
          </div>
        ))}
        {query && filtered.length === 0 && (
          <div style={{ padding: "12px 14px", color: "#718096", fontSize: 12 }}>
            No results
          </div>
        )}
      </div>
    </div>
  );
}
