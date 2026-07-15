/** 大会ランク */
export type TournamentRank = "S" | "A" | "B" | "C" | "D";

/** 端数処理（表示用）のモード */
export type RoundingMode =
  | "decimal2" // 小数第2位まで表示
  | "decimal1" // 小数第1位まで表示
  | "round" // 四捨五入して整数表示
  | "floor"; // 小数点以下切り捨て

/** 計算関数への入力 */
export interface CalculateTournamentPointInput {
  tournamentRank: TournamentRank;
  entryCount: number;
  finalPosition: number;
}

/** 7位以下の順位係数を算出したときの内訳（表示用） */
export interface PositionCoefficientFormula {
  itp: number;
  finalPosition: number;
  /** クランプ前の生の計算値 */
  rawValue: number;
}

/** 計算結果 */
export type TournamentPointResult =
  | {
      status: "in-the-prize";
      /** 丸める前の獲得ポイント */
      point: number;
      basePoint: number;
      entryCoefficient: number;
      positionCoefficient: number;
      itp: number;
      /** 7位以下の場合のみ、係数算出式の内訳を持つ */
      positionFormula: PositionCoefficientFormula | null;
    }
  | {
      status: "out-of-prize";
      point: 0;
      itp: number;
    };

/** バリデーション結果 */
export type ValidationResult =
  | { valid: true; value: number }
  | { valid: false; error: string };
