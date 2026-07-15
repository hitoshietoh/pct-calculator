import type { TournamentRank, ValidationResult } from "./types";
import { TOURNAMENT_RANKS } from "./constants";

/** 入力文字列を1以上の整数としてパースする。失敗時はエラーメッセージを返す */
function parsePositiveInteger(
  raw: string,
  label: string,
): ValidationResult {
  const trimmed = raw.trim();
  if (trimmed === "") {
    return { valid: false, error: `${label}を入力してください` };
  }
  // 全角数字・指数表記・記号混じりを弾くため、半角数字のみを許可する
  if (!/^[0-9]+$/.test(trimmed)) {
    if (/^-?[0-9]*\.[0-9]+$/.test(trimmed)) {
      return { valid: false, error: `${label}は整数で入力してください` };
    }
    return { valid: false, error: `${label}は半角数字で入力してください` };
  }
  const value = Number(trimmed);
  if (!Number.isSafeInteger(value) || value < 1) {
    return { valid: false, error: `${label}は1以上の整数で入力してください` };
  }
  return { valid: true, value };
}

/** エントリー数のバリデーション */
export function validateEntryCount(raw: string): ValidationResult {
  return parsePositiveInteger(raw, "エントリー数");
}

/**
 * 最終順位のバリデーション。
 * entryCountはバリデーション済みのエントリー数（未確定時はnull）。
 */
export function validateFinalPosition(
  raw: string,
  entryCount: number | null,
): ValidationResult {
  const result = parsePositiveInteger(raw, "最終順位");
  if (!result.valid) {
    return result;
  }
  if (entryCount !== null && result.value > entryCount) {
    return {
      valid: false,
      error: "最終順位がエントリー数を超えています",
    };
  }
  return result;
}

/** URLクエリなど外部由来の文字列を大会ランクとして解釈する */
export function parseTournamentRank(raw: string | null): TournamentRank | null {
  if (raw === null) {
    return null;
  }
  const upper = raw.toUpperCase();
  return (
    TOURNAMENT_RANKS.find((rank) => rank === upper) ?? null
  );
}
