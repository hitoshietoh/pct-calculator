# トナメポイント計算機

ポーカーチェイスのトーナメントで獲得できるトナメポイントを、大会ランク・エントリー数・最終順位から計算する非公式のWebツールです。

計算仕様は[公式ページの解説](https://poker-chase.com/tips/tournament_ranking/)に基づいています。

```
獲得ポイント = 大会ランク基礎点 × エントリー数係数 × 最終順位係数
ITP（入賞ライン） = max(1, floor(エントリー数 × 0.15))
```

端数処理は**小数点以下切り捨て**で表示します（内部では丸める前の値を保持し、`formatTournamentPoint(point, roundingMode)` のモード変更だけで表示仕様を変えられます）。

## 技術構成

- Next.js（App Router）/ TypeScript
- Tailwind CSS / shadcn/ui
- Vitest（計算ロジックの単体テスト）
- 外部API・DBなし（ブラウザ内で計算が完結）

## 開発

```bash
npm install
npm run dev        # http://localhost:3000
```

## チェック

```bash
npm run lint       # ESLint
npm run typecheck  # tsc --noEmit
npm test           # Vitest（計算ロジック）
npm run build      # 本番ビルド
```

## URL共有

入力条件はクエリパラメータに保持されます。

```
/?rank=B&entries=500&position=10
```

## ディレクトリ

- `lib/tournament-point/` — 計算ロジック（純粋関数）・定数・バリデーション・表示整形
- `components/` — UIコンポーネント
- `tests/` — 計算ロジックの単体テスト
