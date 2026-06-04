import { useMemo, useState } from "react";
import { Scanner } from "./components/Scanner";
import { Results } from "./components/Results";
import { scan } from "./lib/matcher";
import { LANGUAGES, recognize, type OcrProgress } from "./lib/ocr";
import type { ScanResult } from "./types";

type Phase = "idle" | "scanning" | "done";

export default function App() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [progress, setProgress] = useState<OcrProgress | null>(null);
  const [result, setResult] = useState<ScanResult | null>(null);
  const [selected, setSelected] = useState<Set<string>>(new Set(["eng"]));
  const [preview, setPreview] = useState<string | null>(null);

  const langString = useMemo(
    () => LANGUAGES.filter((l) => selected.has(l.code)).map((l) => l.code).join("+"),
    [selected],
  );

  function toggleLang(code: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(code)) {
        if (next.size > 1) next.delete(code); // keep at least one
      } else {
        next.add(code);
      }
      return next;
    });
  }

  async function handleCapture(image: Blob) {
    setPreview(URL.createObjectURL(image));
    setPhase("scanning");
    setProgress({ status: "starting", progress: 0 });
    try {
      const text = await recognize(image, langString || "eng", setProgress);
      setResult(scan(text));
      setPhase("done");
    } catch (err) {
      setResult({
        rawText: "",
        notVegan: [],
        maybe: [],
      });
      console.error(err);
      setPhase("done");
    }
  }

  function reset() {
    setResult(null);
    setPreview(null);
    setPhase("idle");
  }

  return (
    <div className="app">
      <header className="header">
        <h1>
          <span aria-hidden>🌱</span> Is It Vegan?
        </h1>
        <p className="tagline">Scan the ingredients. See what isn't vegan.</p>
      </header>

      <main className="main">
        {phase === "idle" && (
          <>
            <div className="langs">
              <p className="langs-label">Label language(s):</p>
              <div className="chips">
                {LANGUAGES.map((l) => (
                  <button
                    key={l.code}
                    className={`chip ${selected.has(l.code) ? "on" : ""}`}
                    onClick={() => toggleLang(l.code)}
                    aria-pressed={selected.has(l.code)}
                  >
                    {l.label}
                  </button>
                ))}
              </div>
            </div>
            <Scanner onCapture={handleCapture} />
          </>
        )}

        {phase === "scanning" && (
          <div className="scanning">
            {preview && <img src={preview} alt="" className="preview" />}
            <div className="spinner" aria-hidden />
            <p className="status">
              Reading the label… {Math.round((progress?.progress ?? 0) * 100)}%
            </p>
            <p className="muted small">{progress?.status}</p>
          </div>
        )}

        {phase === "done" && result && (
          <Results result={result} onReset={reset} />
        )}
      </main>

      <footer className="footer">
        <p>
          This is a helper, not a guarantee. Always read the label — recipes and
          OCR can be wrong, and trace ingredients may not be listed.
        </p>
      </footer>
    </div>
  );
}
