import { useMemo, useState } from "react";
import { Scanner } from "./components/Scanner";
import { BarcodeScanner } from "./components/BarcodeScanner";
import { Results } from "./components/Results";
import { scan } from "./lib/matcher";
import { LANGUAGES, recognize, type OcrProgress } from "./lib/ocr";
import { lookupBarcode } from "./lib/openFoodFacts";
import type { ScanResult } from "./types";

type Mode = "ingredients" | "barcode";
type Phase = "idle" | "barcode-scanning" | "working" | "done";

export default function App() {
  const [mode, setMode] = useState<Mode>("ingredients");
  const [phase, setPhase] = useState<Phase>("idle");
  const [progress, setProgress] = useState<OcrProgress | null>(null);
  const [status, setStatus] = useState("");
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
    setPhase("working");
    setStatus("Reading the label…");
    setProgress({ status: "starting", progress: 0 });
    try {
      const text = await recognize(image, langString || "eng", setProgress);
      setResult({ source: "ocr", ...scan(text) });
    } catch (err) {
      console.error(err);
      setResult({ source: "ocr", rawText: "", notVegan: [], maybe: [] });
    }
    setPhase("done");
  }

  async function handleBarcode(barcode: string) {
    setPhase("working");
    setProgress(null);
    setStatus("Looking up product…");
    try {
      const { product, ingredientsText } = await lookupBarcode(barcode);
      if (!product) {
        setResult({
          source: "barcode",
          barcode,
          notFound: true,
          rawText: "",
          notVegan: [],
          maybe: [],
        });
      } else {
        setResult({ source: "barcode", barcode, product, ...scan(ingredientsText) });
      }
    } catch (err) {
      console.error(err);
      setResult({
        source: "barcode",
        barcode,
        lookupError: true,
        rawText: "",
        notVegan: [],
        maybe: [],
      });
    }
    setPhase("done");
  }

  function reset() {
    setResult(null);
    setPreview(null);
    setPhase("idle");
  }

  function switchMode(m: Mode) {
    setMode(m);
    reset();
  }

  return (
    <div className="app">
      <header className="header">
        <h1>
          <span aria-hidden>🌱</span> Is It Vegan?
        </h1>
        <p className="tagline">Scan a product. See what isn't vegan.</p>
      </header>

      <main className="main">
        {phase === "idle" && (
          <>
            <div className="tabs">
              <button
                className={`tab ${mode === "ingredients" ? "on" : ""}`}
                onClick={() => switchMode("ingredients")}
              >
                📷 Ingredients
              </button>
              <button
                className={`tab ${mode === "barcode" ? "on" : ""}`}
                onClick={() => switchMode("barcode")}
              >
                🏷️ Barcode
              </button>
            </div>

            {mode === "ingredients" ? (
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
            ) : (
              <div className="barcode-intro">
                <p className="muted center">
                  Best for packaged products. Looks up the barcode on{" "}
                  <strong>Open Food Facts</strong> for an instant vegan verdict.
                </p>
                <button
                  className="btn primary full"
                  onClick={() => setPhase("barcode-scanning")}
                >
                  Start barcode scan
                </button>
              </div>
            )}
          </>
        )}

        {phase === "barcode-scanning" && (
          <BarcodeScanner onDetected={handleBarcode} onCancel={reset} />
        )}

        {phase === "working" && (
          <div className="scanning">
            {preview && <img src={preview} alt="" className="preview" />}
            <div className="spinner" aria-hidden />
            <p className="status">
              {status}
              {progress ? ` ${Math.round((progress.progress ?? 0) * 100)}%` : ""}
            </p>
            {progress && <p className="muted small">{progress.status}</p>}
          </div>
        )}

        {phase === "done" && result && <Results result={result} onReset={reset} />}
      </main>

      <footer className="footer">
        <p>
          This is a helper, not a guarantee. Always read the label — recipes,
          databases and OCR can be wrong, and trace ingredients may not be listed.
        </p>
      </footer>
    </div>
  );
}
