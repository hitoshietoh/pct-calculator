import {
  ENTRY_COEFFICIENT_TIERS,
  FIXED_POSITION_COEFFICIENTS,
  FIXED_POSITION_LIMIT,
  ITP_MIN,
  ITP_RATE,
  POSITION_COEFFICIENT_AT_LIMIT,
  POSITION_COEFFICIENT_MAX,
  POSITION_COEFFICIENT_MIN,
  RANK_BASE_POINTS,
} from "./constants";
import type {
  CalculateTournamentPointInput,
  TournamentPointResult,
} from "./types";

/** エントリー数に応じた係数を返す */
export function getEntryCoefficient(entryCount: number): number {
  const tier = ENTRY_COEFFICIENT_TIERS.find(
    ({ min, max }) => entryCount >= min && (max === null || entryCount <= max),
  );
  // バリデーション済みの入力（1以上の整数）では必ずいずれかの区分に該当する
  return tier?.coefficient ?? ENTRY_COEFFICIENT_TIERS[0].coefficient;
}

/** ITP（入賞ライン）＝エントリー数の上位15%以内の順位。最低1 */
export function calculateItp(entryCount: number): number {
  return Math.max(ITP_MIN, Math.floor(entryCount * ITP_RATE));
}

/**
 * 最終順位に応じた順位係数を返す。
 * 入賞圏外（ITPより下）の場合はnullを返す。
 */
export function getPositionCoefficient(
  finalPosition: number,
  itp: number,
): number | null {
  if (finalPosition > itp) {
    return null;
  }
  if (finalPosition <= FIXED_POSITION_LIMIT) {
    return FIXED_POSITION_COEFFICIENTS[finalPosition - 1];
  }
  // ここに到達するのは finalPosition >= 7 かつ finalPosition <= itp、
  // すなわち itp >= 7 のときのみ（除算の分母 itp - 6 は必ず1以上）
  const raw =
    POSITION_COEFFICIENT_MIN +
    (POSITION_COEFFICIENT_AT_LIMIT - POSITION_COEFFICIENT_MIN) *
      ((itp - finalPosition) / (itp - FIXED_POSITION_LIMIT));
  return clampPositionCoefficient(raw);
}

/** 浮動小数点誤差や想定外の入力に備え、順位係数を0.10〜1.00に収める */
export function clampPositionCoefficient(value: number): number {
  if (!Number.isFinite(value)) {
    return POSITION_COEFFICIENT_MIN;
  }
  return Math.min(
    POSITION_COEFFICIENT_MAX,
    Math.max(POSITION_COEFFICIENT_MIN, value),
  );
}

/**
 * 獲得トナメポイントを計算する。
 * 獲得ポイント = 大会ランク基礎点 × エントリー数係数 × 最終順位係数
 *
 * 入力は事前にバリデーション済みであること
 * （entryCount・finalPositionは1以上の整数、finalPosition <= entryCount）。
 */
export function calculateTournamentPoint({
  tournamentRank,
  entryCount,
  finalPosition,
}: CalculateTournamentPointInput): TournamentPointResult {
  const itp = calculateItp(entryCount);
  const positionCoefficient = getPositionCoefficient(finalPosition, itp);

  if (positionCoefficient === null) {
    return { status: "out-of-prize", point: 0, itp };
  }

  const basePoint = RANK_BASE_POINTS[tournamentRank];
  const entryCoefficient = getEntryCoefficient(entryCount);
  const isFormulaBased = finalPosition > FIXED_POSITION_LIMIT;

  return {
    status: "in-the-prize",
    point: basePoint * entryCoefficient * positionCoefficient,
    basePoint,
    entryCoefficient,
    positionCoefficient,
    itp,
    positionFormula: isFormulaBased
      ? { itp, finalPosition, rawValue: positionCoefficient }
      : null,
  };
}
