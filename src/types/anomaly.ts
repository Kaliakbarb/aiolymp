export interface AnomalyDraft {
  ts: number;
  kind: string;
  severity: number; // 0..1
  level: 1 | 2 | 3;
  metadata: Record<string, unknown>;
}
