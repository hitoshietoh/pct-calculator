import { CalculationBreakdown } from "@/components/calculation-breakdown";
import {
  DEFAULT_ROUNDING_MODE,
  formatTournamentPoint,
} from "@/lib/tournament-point/format";
import type { TournamentPointResult } from "@/lib/tournament-point/types";

interface CalculationResultProps {
  result: TournamentPointResult;
  finalPosition: number;
}

export function CalculationResult({
  result,
  finalPosition,
}: CalculationResultProps) {
  if (result.status === "out-of-prize") {
    return (
      <div
        className="space-y-2 rounded-xl border border-border bg-background/40 p-5 text-center"
        role="status"
      >
        <p className="text-sm text-muted-foreground">
          入賞ラインは
          <span className="font-mono font-semibold tabular-nums text-foreground">
            {" "}
            {result.itp}位以内{" "}
          </span>
          です。
        </p>
        <p className="text-sm">
          入力した順位（{finalPosition}位）は入賞圏外のため、獲得ポイントは
          <span className="font-mono font-bold"> 0pt </span>
          です。
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-gold/40 bg-gradient-to-b from-grad-violet/25 via-background/20 to-grad-blue/15 p-6 text-center">
        <p className="text-xs font-semibold tracking-widest text-muted-foreground">
          獲得トナメポイント
        </p>
        <p
          className="mt-2 font-mono text-5xl font-bold tabular-nums text-gradient-gold sm:text-6xl"
          aria-live="polite"
        >
          {formatTournamentPoint(result.point, DEFAULT_ROUNDING_MODE)}
          <span className="ml-2 text-xl font-medium">pt</span>
        </p>
        <p className="mt-2 text-xs text-muted-foreground/80">
          小数点以下切り捨てで表示しています
        </p>
      </div>

      <CalculationBreakdown result={result} finalPosition={finalPosition} />
    </div>
  );
}
