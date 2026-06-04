import type { Category, ScanResult } from "../types";
import { computeVerdict } from "../lib/verdict";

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
  const { notVegan, maybe, rawText, product, source, barcode } = result;
  const verdict = computeVerdict(result);

  return (
    <div className="results">
      {product && (
        <div className="product">
          {product.imageUrl && (
            <img src={product.imageUrl} alt="" className="product-img" />
          )}
          <div>
            <strong className="product-name">
              {product.name || "Unnamed product"}
            </strong>
            {product.brand && <p className="muted">{product.brand}</p>}
            {product.labels.length > 0 && (
              <div className="label-tags">
                {product.labels.map((l) => (
                  <span key={l} className="label-tag">
                    {l}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      <div className={`verdict ${verdict.kind}`}>
        <span className="big-emoji" aria-hidden>
          {verdict.emoji}
        </span>
        <h2>{verdict.title}</h2>
        <p className="muted">{verdict.subtitle}</p>
      </div>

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

      {(rawText.trim() || (source === "barcode" && barcode)) && (
        <details className="raw">
          <summary>
            {source === "barcode" ? "Ingredients & barcode" : "Show scanned text"}
          </summary>
          {source === "barcode" && barcode && (
            <p className="muted small">Barcode: {barcode}</p>
          )}
          <pre>{rawText.trim() || "(no ingredient text available)"}</pre>
        </details>
      )}

      <button className="btn primary full" onClick={onReset}>
        Scan another
      </button>
    </div>
  );
}
