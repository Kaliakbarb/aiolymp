export type Token = string;

export interface PPMSerialized {
  maxOrder: number;
  counts: Record<string, Record<string, number>>;
  totals: Record<string, number>;
}
