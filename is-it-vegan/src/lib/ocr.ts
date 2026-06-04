import { createWorker, type Worker } from "tesseract.js";

/**
 * Languages the user can scan. Tesseract downloads a trained-data file per
 * language on first use (cached by the service worker for offline use).
 * Kept to common Latin-script travel languages for the MVP.
 */
export const LANGUAGES = [
  { code: "eng", label: "English" },
  { code: "spa", label: "Español" },
  { code: "fra", label: "Français" },
  { code: "deu", label: "Deutsch" },
  { code: "ita", label: "Italiano" },
  { code: "por", label: "Português" },
  { code: "nld", label: "Nederlands" },
] as const;

export type LangCode = (typeof LANGUAGES)[number]["code"];

export interface OcrProgress {
  status: string;
  progress: number; // 0..1
}

let worker: Worker | null = null;
let workerLangs = "";

/**
 * Run OCR on an image. `langs` is one or more Tesseract codes joined with "+"
 * (e.g. "eng+spa"). The worker is reused across scans and only rebuilt when the
 * language set changes.
 */
export async function recognize(
  image: Blob | string,
  langs: string,
  onProgress?: (p: OcrProgress) => void,
): Promise<string> {
  if (!worker || workerLangs !== langs) {
    if (worker) await worker.terminate();
    worker = await createWorker(langs, 1, {
      logger: (m) =>
        onProgress?.({ status: m.status, progress: m.progress ?? 0 }),
    });
    workerLangs = langs;
  }
  const { data } = await worker.recognize(image);
  return data.text;
}
