import type { Category, ScanResult } from "../types";

const CATEGORY_EMOJI: Record<Category, string> = {
  dairy: "🥛",
  egg: "🥚",
  meat: "🥩",
  fish: "🐟",
  honey: "🍯",
  additive: "🧪",
  other: "❓",
};

interface Props {
  result: ScanResult;
  onReset: () => void;
}

export function Results({ result, onReset }: Props) {
  const { notVegan, maybe, rawText } = result;
  const clear = notVegan.length === 0 && maybe.length === 0;

  return (
    <div className="results">
      {clear ? (
        <div className="verdict ok">
          <span className="big-emoji" aria-hidden>✅</span>
          <h2>No non-vegan ingredients found</h2>
          <p className="muted">
            Nothing in our list turned up — but OCR isn't perfect. Give the
            ingredients a quick read to be sure.
          </p>
        </div>
      ) : notVegan.length > 0 ? (
        <div className="verdict bad">
          <span className="big-emoji" aria-hidden>🚫</span>
          <h2>Not vegan</h2>
          <p className="muted">We spotted animal-derived ingredients.</p>
        </div>
      ) : (
        <div className="verdict warn">
          <span className="big-emoji" aria-hidden>⚠️</span>
          <h2>Might not be vegan</h2>
          <p className="muted">Some ingredients could be animal-derived — check the brand.</p>
        </div>
      )}

      {notVegan.length > 0 && (
        <section>
          <h3 className="section-title bad-text">Not vegan</h3>
          <ul className="matches">
            {notVegan.map((m) => (
              <li key={m.entry.id} className="match bad">
                <span className="match-emoji" aria-hidden>
                  {CATEGORY_EMOJI[m.entry.category]}
                </span>
                <div>
                  <strong>“{m.matchedText}”</strong>
                  <p className="muted">{m.entry.note}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {maybe.length > 0 && (
        <section>
          <h3 className="section-title warn-text">Double-check these</h3>
          <ul className="matches">
            {maybe.map((m) => (
              <li key={m.entry.id} className="match warn">
                <span className="match-emoji" aria-hidden>
                  {CATEGORY_EMOJI[m.entry.category]}
                </span>
                <div>
                  <strong>“{m.matchedText}”</strong>
                  <p className="muted">{m.entry.note}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      <details className="raw">
        <summary>Show scanned text</summary>
        <pre>{rawText.trim() || "(no text detected)"}</pre>
      </details>

      <button className="btn primary full" onClick={onReset}>
        Scan another
      </button>
    </div>
  );
}
