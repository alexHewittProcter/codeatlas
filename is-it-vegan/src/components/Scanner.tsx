import { useEffect, useRef, useState } from "react";

interface Props {
  onCapture: (image: Blob) => void;
  disabled?: boolean;
}

/**
 * Live camera preview with a capture button. Falls back to a file/photo input
 * (which on mobile opens the native camera) when getUserMedia is unavailable
 * or permission is denied.
 */
export function Scanner({ onCapture, disabled }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [active, setActive] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function startCamera() {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setActive(true);
    } catch {
      setError(
        "Couldn't open the camera. You can still take or pick a photo below.",
      );
    }
  }

  function stopCamera() {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setActive(false);
  }

  useEffect(() => stopCamera, []);

  function capture() {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d")?.drawImage(video, 0, 0);
    canvas.toBlob(
      (blob) => {
        if (blob) onCapture(blob);
      },
      "image/jpeg",
      0.92,
    );
  }

  function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) onCapture(file);
    e.target.value = "";
  }

  return (
    <div className="scanner">
      <div className="viewport">
        <video ref={videoRef} playsInline muted className={active ? "" : "hidden"} />
        {!active && (
          <div className="viewport-placeholder">
            <span className="big-emoji" aria-hidden>📷</span>
            <p>Point your camera at the ingredients list</p>
          </div>
        )}
        {active && <div className="frame-guide" aria-hidden />}
      </div>

      {error && <p className="error">{error}</p>}

      <div className="controls">
        {!active ? (
          <button className="btn primary" onClick={startCamera} disabled={disabled}>
            Open camera
          </button>
        ) : (
          <>
            <button className="btn primary" onClick={capture} disabled={disabled}>
              Scan ingredients
            </button>
            <button className="btn ghost" onClick={stopCamera} disabled={disabled}>
              Stop
            </button>
          </>
        )}

        <button
          className="btn ghost"
          onClick={() => fileRef.current?.click()}
          disabled={disabled}
        >
          Use a photo
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          capture="environment"
          hidden
          onChange={onFile}
        />
      </div>
    </div>
  );
}
