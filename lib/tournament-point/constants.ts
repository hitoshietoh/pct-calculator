import type { TournamentRank } from "./types";

/** 大会ランクごとの基礎点 */
export const RANK_BASE_POINTS: Record<TournamentRank, number> = {
  S: 200,
  A: 150,
  B: 120,
  C: 80,
  D: 40,
};

/** 大会ランクごとの代表的な対象大会（UI補足表示用） */
export const RANK_EXAMPLES: Record<TournamentRank, string> = {
  S: "チャンピオンチェイスなど",
  A: "キングトーナメントなど",
  B: "キングトーナメント後夜祭など",
  C: "Deep",
  D: "Turbo／フリーロール",
};

/** 選択肢として表示する順序 */
export const TOURNAMENT_RANKS: readonly TournamentRank[] = [
  "S",
  "A",
  "B",
  "C",
  "D",
];

/** エントリー数係数のテーブル（min〜max人でcoefficient。maxがnullは上限なし） */
export const ENTRY_COEFFICIENT_TIERS: readonly {
  min: number;
  max: number | null;
  coefficient: number;
}[] = [
  { min: 1, max: 299, coefficient: 1.0 },
  { min: 300, max: 399, coefficient: 1.1 },
  { min: 400, max: 599, coefficient: 1.2 },
  { min: 600, max: 899, coefficient: 1.3 },
  { min: 900, max: 1299, coefficient: 1.5 },
  { min: 1300, max: 1999, coefficient: 1.7 },
  { min: 2000, max: 2999, coefficient: 1.8 },
  { min: 3000, max: null, coefficient: 2.0 },
];

/** ITP（入賞ライン）＝エントリー数の上位15% */
export const ITP_RATE = 0.15;

/** ITPの最小値 */
export const ITP_MIN = 1;

/** 1位〜6位の固定順位係数 */
export const FIXED_POSITION_COEFFICIENTS: readonly number[] = [
  1.0, // 1位
  0.9, // 2位
  0.82, // 3位
  0.75, // 4位
  0.68, // 5位
  0.62, // 6位
];

/** 固定係数を使う順位の上限（6位まで） */
export const FIXED_POSITION_LIMIT = FIXED_POSITION_COEFFICIENTS.length;

/** 7位以下の係数計算に使う起点（6位の係数） */
export const POSITION_COEFFICIENT_AT_LIMIT =
  FIXED_POSITION_COEFFICIENTS[FIXED_POSITION_LIMIT - 1];

/** 順位係数の下限（ITP最下位） */
export const POSITION_COEFFICIENT_MIN = 0.1;

/** 順位係数の上限（1位） */
export const POSITION_COEFFICIENT_MAX = 1.0;
