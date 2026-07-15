"use client";

import {
  RANK_BASE_POINTS,
  RANK_EXAMPLES,
  TOURNAMENT_RANKS,
} from "@/lib/tournament-point/constants";
import type { TournamentRank } from "@/lib/tournament-point/types";
import { cn } from "@/lib/utils";

interface RankSelectorProps {
  value: TournamentRank | null;
  onChange: (rank: TournamentRank) => void;
}

export function RankSelector({ value, onChange }: RankSelectorProps) {
  return (
    <div
      role="group"
      aria-label="大会ランクを選択"
      className="grid grid-cols-1 gap-2 sm:grid-cols-2"
    >
      {TOURNAMENT_RANKS.map((rank) => {
        const selected = value === rank;
        return (
          <button
            key={rank}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(rank)}
            className={cn(
              "flex min-h-16 items-center gap-4 rounded-xl border px-4 py-3 text-left transition-colors",
              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
              selected
                ? "border-gold/70 bg-gradient-to-r from-grad-violet/30 to-grad-blue/20 shadow-[inset_0_0_0_1px_var(--gold)]"
                : "border-border bg-secondary/40 hover:bg-secondary/70",
            )}
          >
            <span
              className={cn(
                "flex size-11 shrink-0 items-center justify-center rounded-lg border text-2xl font-bold",
                selected
                  ? "border-gold/60 text-gradient-gold"
                  : "border-border text-muted-foreground",
              )}
              aria-hidden="true"
            >
              {rank}
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex items-baseline justify-between gap-2">
                <span className="font-semibold">{rank}ランク</span>
                <span
                  className={cn(
                    "font-mono text-sm tabular-nums",
                    selected ? "text-gold-soft" : "text-muted-foreground",
                  )}
                >
                  基礎点 {RANK_BASE_POINTS[rank]}
                </span>
              </span>
              <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                {RANK_EXAMPLES[rank]}
              </span>
            </span>
            {selected && (
              <span className="sr-only">選択中</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
