import {
  FIXED_POSITION_LIMIT,
  POSITION_COEFFICIENT_AT_LIMIT,
  POSITION_COEFFICIENT_MIN,
} from "@/lib/tournament-point/constants";
import type { TournamentPointResult } from "@/lib/tournament-point/types";

interface CalculationBreakdownProps {
  result: Extract<TournamentPointResult, { status: "in-the-prize" }>;
  finalPosition: number;
}

export function CalculationBreakdown({
  result,
  finalPosition,
}: CalculationBreakdownProps) {
  const { basePoint, entryCoefficient, positionCoefficient, positionFormula } =
    result;
  // 1〜6位の固定係数は2桁で正確に表せるが、式で算出した係数は丸めると
  // 乗算結果と食い違うため、4桁表示＋近似記号（≒）で扱う
  const isFormulaBased = positionFormula !== null;
  const coefficientLabel = positionCoefficient.toFixed(isFormulaBased ? 4 : 2);

  return (
    <div className="space-y-3 rounded-xl border border-border bg-background/40 p-4 text-sm">
      <h3 className="text-xs font-semibold tracking-wider text-muted-foreground">
        計算内訳
      </h3>
      <dl className="space-y-1.5">
        <div className="flex items-baseline justify-between gap-4">
          <dt className="text-muted-foreground">大会ランク基礎点</dt>
          <dd className="font-mono tabular-nums">{basePoint}</dd>
        </div>
        <div className="flex items-baseline justify-between gap-4">
          <dt className="text-muted-foreground">エントリー数係数</dt>
          <dd className="font-mono tabular-nums">
            {entryCoefficient.toFixed(1)}
          </dd>
        </div>
        <div className="flex items-baseline justify-between gap-4">
          <dt className="text-muted-foreground">
            最終順位係数（{finalPosition}位）
          </dt>
          <dd className="font-mono tabular-nums">
            {coefficientLabel}
          </dd>
        </div>
      </dl>

      {positionFormula && (
        <div className="space-y-1 rounded-lg bg-secondary/50 p-3 font-mono text-xs leading-relaxed">
          <p className="font-sans text-muted-foreground">
            順位係数（7位以下・ITP以内）
          </p>
          <p className="break-words">
            {POSITION_COEFFICIENT_MIN.toFixed(2)} + (
            {POSITION_COEFFICIENT_AT_LIMIT.toFixed(2)} −{" "}
            {POSITION_COEFFICIENT_MIN.toFixed(2)}) × (ITP − 順位) ÷ (ITP −{" "}
            {FIXED_POSITION_LIMIT})
          </p>
          <p className="break-words text-muted-foreground">
            = {POSITION_COEFFICIENT_MIN.toFixed(2)} + (
            {POSITION_COEFFICIENT_AT_LIMIT.toFixed(2)} −{" "}
            {POSITION_COEFFICIENT_MIN.toFixed(2)}) × ({positionFormula.itp} −{" "}
            {positionFormula.finalPosition}) ÷ ({positionFormula.itp} −{" "}
            {FIXED_POSITION_LIMIT}) ≒ {coefficientLabel}
          </p>
        </div>
      )}

      <p className="border-t border-border pt-3 font-mono text-xs tabular-nums text-muted-foreground">
        {basePoint} × {entryCoefficient.toFixed(1)} ×{" "}
        {coefficientLabel} {isFormulaBased ? "≒" : "="} {result.point.toFixed(4)}{" "}
        pt
      </p>
    </div>
  );
}
