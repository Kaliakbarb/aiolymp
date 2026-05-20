export type EventType =
  | "keydown"
  | "keyup"
  | "paste"
  | "cut"
  | "copy"
  | "focus"
  | "blur"
  | "cursor_jump"
  | "model_change";

export interface CapturedEvent {
  ts: number;
  type: EventType;
  key: string | null;
  delta_len: number;
  cursor_pos: number;
  total_len: number;
}
