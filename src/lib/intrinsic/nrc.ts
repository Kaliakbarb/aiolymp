import type { PPMModel } from "@/lib/intrinsic/ppm";

/** Normalised Resampling Compression: bits-per-symbol of `text` under `model`. */
export function nrc(text: string, model: PPMModel): number {
  if (text.length === 0) return Infinity;
  return model.codeLengthBits(text) / text.length;
}
