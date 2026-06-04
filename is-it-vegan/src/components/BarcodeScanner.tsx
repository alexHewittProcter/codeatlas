import { useEffect, useRef, useState } from "react";

interface Props {
  onDetected: (barcode: string) => void;
  onCancel: () => void;
}

/**
 * Continuously scans the camera feed for a product barcode (EAN/UPC, etc.)
 * using ZXing, which works across browsers including iOS Safari where the
 * native BarcodeDetector API isn't available. The library is loaded lazily so
 * it doesn't bloat the initial bundle.
 */
export function BarcodeScanner({ onDetected, onCancel }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let stopped = false;
    let controls: { stop: () => void } | null = null;
    let fired = false;

    (async () => {
      try {
        const { BrowserMultiFormatReader } = await import("@zxing/browser");
        const reader = new BrowserMultiFormatReader();
        controls = await reader.decodeFromConstraints(
          { video: { facingMode: { ideal: "environment" } } },
          videoRef.current!,
          (result) => {
            if (result && !fired) {
              fired = true;
              onDetected(result.getText());
            }
          },
        );
        if (stopped) controls.stop();
      } catch {
        setError("Couldn't start the barcode scanner. Check camera permissions.");
      }
    })();

    return () => {
      stopped = true;
      controls?.stop();
    };
  }, [onDetected]);

  return (
    <div className="scanner">
      <div className="viewport">
        <video ref={videoRef} playsInline muted />
        <div className="barcode-guide" aria-hidden />
      </div>
      <p className="muted center">Line the barcode up inside the box.</p>
      {error && <p className="error">{error}</p>}
      <div className="controls">
        <button className="btn ghost full" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </div>
  );
}
