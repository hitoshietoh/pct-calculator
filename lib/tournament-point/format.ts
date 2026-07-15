import type { RoundingMode } from "./types";

/** 表示に使う端数処理モード（ゲーム内表示に合わせて切り捨て固定） */
export const DEFAULT_ROUNDING_MODE: RoundingMode = "floor";

/**
 * 獲得ポイントを表示用の文字列に整形する。
 * 内部では丸める前の値を保持し、表示時のみこの関数で丸める。
 */
export function formatTournamentPoint(
  point: number,
  roundingMode: RoundingMode,
): string {
  if (!Number.isFinite(point)) {
    return "0";
  }
  switch (roundingMode) {
    case "decimal2":
      return point.toFixed(2);
    case "decimal1":
      return point.toFixed(1);
    case "round":
      return String(Math.round(point));
    case "floor":
      return String(Math.floor(point));
  }
}
