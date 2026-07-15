"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CalculationResult } from "@/components/calculation-result";
import { RankSelector } from "@/components/rank-selector";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  calculateItp,
  calculateTournamentPoint,
  getEntryCoefficient,
} from "@/lib/tournament-point/calculate";
import type { TournamentRank } from "@/lib/tournament-point/types";
import {
  parseTournamentRank,
  validateEntryCount,
  validateFinalPosition,
} from "@/lib/tournament-point/validation";
import { cn } from "@/lib/utils";

const TOAST_DURATION_MS = 2500;

export function TournamentPointCalculator() {
  const searchParams = useSearchParams();

  const [rank, setRank] = useState<TournamentRank | null>(() =>
    parseTournamentRank(searchParams.get("rank")),
  );
  const [entryRaw, setEntryRaw] = useState<string>(
    () => searchParams.get("entries") ?? "",
  );
  const [positionRaw, setPositionRaw] = useState<string>(
    () => searchParams.get("position") ?? "",
  );
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const entryValidation = useMemo(
    () => validateEntryCount(entryRaw),
    [entryRaw],
  );
  const entryCount = entryValidation.valid ? entryValidation.value : null;

  const positionValidation = useMemo(
    () => validateFinalPosition(positionRaw, entryCount),
    [positionRaw, entryCount],
  );
  const finalPosition = positionValidation.valid
    ? positionValidation.value
    : null;

  const itp = entryCount !== null ? calculateItp(entryCount) : null;

  const result = useMemo(() => {
    if (rank === null || entryCount === null || finalPosition === null) {
      return null;
    }
    return calculateTournamentPoint({
      tournamentRank: rank,
      entryCount,
      finalPosition,
    });
  }, [rank, entryCount, finalPosition]);

  // 入力条件をURLクエリパラメータに反映する（履歴は増やさない）
  useEffect(() => {
    const params = new URLSearchParams();
    if (rank !== null) params.set("rank", rank);
    if (entryRaw.trim() !== "") params.set("entries", entryRaw.trim());
    if (positionRaw.trim() !== "") params.set("position", positionRaw.trim());
    const query = params.toString();
    const url = query
      ? `${window.location.pathname}?${query}`
      : window.location.pathname;
    window.history.replaceState(null, "", url);
  }, [rank, entryRaw, positionRaw]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current !== null) {
      clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = setTimeout(() => setToast(null), TOAST_DURATION_MS);
  }, []);

  const handleShare = useCallback(async () => {
    const url = window.location.href;
    try {
      if (typeof navigator.share === "function") {
        await navigator.share({
          title: "トナメポイント計算機",
          url,
        });
        return;
      }
      await navigator.clipboard.writeText(url);
      showToast("URLをコピーしました");
    } catch (error) {
      // 共有画面のキャンセルはエラー扱いにしない
      if (error instanceof DOMException && error.name === "AbortError") {
        return;
      }
      showToast("共有に失敗しました");
    }
  }, [showToast]);

  const handleReset = useCallback(() => {
    setRank(null);
    setEntryRaw("");
    setPositionRaw("");
    window.history.replaceState(null, "", window.location.pathname);
  }, []);

  const entryError =
    entryRaw.trim() !== "" && !entryValidation.valid
      ? entryValidation.error
      : null;
  const positionError =
    positionRaw.trim() !== "" && !positionValidation.valid
      ? positionValidation.error
      : null;

  const positionStatus: "in" | "out" | "error" | null =
    positionRaw.trim() === ""
      ? null
      : positionError !== null
        ? "error"
        : finalPosition !== null && itp !== null
          ? finalPosition <= itp
            ? "in"
            : "out"
          : null;

  return (
    <div className="space-y-4">
      <Card className="border-border/80 bg-card/80 backdrop-blur">
        <CardHeader>
          <CardTitle className="text-sm font-semibold tracking-wider text-muted-foreground">
            大会ランク
          </CardTitle>
        </CardHeader>
        <CardContent>
          <RankSelector value={rank} onChange={setRank} />
        </CardContent>
      </Card>

      <Card className="border-border/80 bg-card/80 backdrop-blur">
        <CardHeader>
          <CardTitle className="text-sm font-semibold tracking-wider text-muted-foreground">
            エントリー数・最終順位
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="entry-count">エントリー数</Label>
            <Input
              id="entry-count"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              placeholder="例：300"
              value={entryRaw}
              onChange={(event) => setEntryRaw(event.target.value)}
              aria-invalid={entryError !== null}
              aria-describedby="entry-count-info entry-count-error"
              className="h-12 !text-base font-mono tabular-nums"
            />
            <p
              id="entry-count-error"
              role="alert"
              className="min-h-0 text-xs text-destructive empty:hidden"
            >
              {entryError}
            </p>
            <div
              id="entry-count-info"
              className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground"
            >
              {entryCount !== null && itp !== null ? (
                <>
                  <span>
                    係数{" "}
                    <span className="font-mono font-semibold tabular-nums text-foreground">
                      {getEntryCoefficient(entryCount).toFixed(1)}
                    </span>
                  </span>
                  <span>
                    入賞ライン：
                    <span className="font-mono font-semibold tabular-nums text-gold-soft">
                      {itp}位以内
                    </span>
                  </span>
                  <span>
                    上位15% ≒{" "}
                    <span className="font-mono font-semibold tabular-nums text-foreground">
                      {itp}人
                    </span>
                  </span>
                </>
              ) : (
                <span>1以上の整数を入力してください</span>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="final-position">最終順位</Label>
            <Input
              id="final-position"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              placeholder="例：10"
              value={positionRaw}
              onChange={(event) => setPositionRaw(event.target.value)}
              aria-invalid={positionError !== null}
              aria-describedby="final-position-status final-position-error"
              className="h-12 !text-base font-mono tabular-nums"
            />
            <p
              id="final-position-error"
              role="alert"
              className="text-xs text-destructive empty:hidden"
            >
              {positionError}
            </p>
            <p id="final-position-status" className="text-xs empty:hidden">
              {positionStatus === "in" && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/50 bg-gold/10 px-2.5 py-1 font-semibold text-gold-soft">
                  ✓ 入賞圏内
                </span>
              )}
              {positionStatus === "out" && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary/60 px-2.5 py-1 font-semibold text-muted-foreground">
                  − 入賞圏外
                </span>
              )}
              {positionStatus === "error" && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-destructive/50 bg-destructive/10 px-2.5 py-1 font-semibold text-destructive">
                  ! 入力エラー
                </span>
              )}
            </p>
          </div>
        </CardContent>
      </Card>

      <Card className="border-border/80 bg-card/80 backdrop-blur">
        <CardHeader>
          <CardTitle className="text-sm font-semibold tracking-wider text-muted-foreground">
            計算結果
          </CardTitle>
        </CardHeader>
        <CardContent>
          {result !== null && finalPosition !== null ? (
            <CalculationResult result={result} finalPosition={finalPosition} />
          ) : (
            <p
              className="rounded-xl border border-dashed border-border bg-background/30 p-6 text-center text-sm text-muted-foreground"
              role="status"
            >
              大会ランク・エントリー数・最終順位を入力すると
              <br className="sm:hidden" />
              自動で計算されます
            </p>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 gap-3">
        <Button
          type="button"
          variant="default"
          onClick={handleShare}
          disabled={result === null}
          className="h-12 text-base font-semibold"
        >
          計算結果を共有
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={handleReset}
          className="h-12 text-base"
        >
          入力内容をリセット
        </Button>
      </div>

      <div
        role="status"
        aria-live="polite"
        className={cn(
          "pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center transition-opacity",
          toast === null && "opacity-0",
        )}
      >
        {toast !== null && (
          <span className="rounded-full border border-gold/40 bg-card px-4 py-2 text-sm shadow-lg">
            {toast}
          </span>
        )}
      </div>
    </div>
  );
}
