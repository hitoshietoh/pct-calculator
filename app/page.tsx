import { Suspense } from "react";
import { TournamentPointCalculator } from "@/components/tournament-point-calculator";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 pb-16 pt-10 sm:px-6">
      <header className="mb-8 text-center">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          <span className="text-gradient-gold">トナメポイント計算機</span>
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          大会ランク・参加人数・順位から獲得ポイントを計算
        </p>
        <p className="mt-1 text-xs text-muted-foreground/70">
          ※ ポーカーチェイス非公式のファンメイドツールです
        </p>
      </header>

      <Suspense fallback={null}>
        <TournamentPointCalculator />
      </Suspense>

      <footer className="mt-10 text-center text-xs text-muted-foreground/70">
        <p>
          計算仕様は
          <a
            href="https://poker-chase.com/tips/tournament_ranking/"
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2 hover:text-foreground"
          >
            公式ページの解説
          </a>
          に基づいています。獲得ポイントは小数点以下を切り捨てて表示します。
        </p>
      </footer>
    </main>
  );
}
