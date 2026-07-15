import { describe, expect, it } from "vitest";
import {
  calculateItp,
  calculateTournamentPoint,
  getEntryCoefficient,
  getPositionCoefficient,
} from "@/lib/tournament-point/calculate";
import { RANK_BASE_POINTS } from "@/lib/tournament-point/constants";
import { formatTournamentPoint } from "@/lib/tournament-point/format";
import {
  validateEntryCount,
  validateFinalPosition,
} from "@/lib/tournament-point/validation";

describe("大会ランク基礎点", () => {
  it.each([
    ["S", 200],
    ["A", 150],
    ["B", 120],
    ["C", 80],
    ["D", 40],
  ] as const)("%sランクの基礎点が%d", (rank, expected) => {
    expect(RANK_BASE_POINTS[rank]).toBe(expected);
  });
});

describe("エントリー数係数の境界値", () => {
  it.each([
    [1, 1.0],
    [299, 1.0],
    [300, 1.1],
    [399, 1.1],
    [400, 1.2],
    [599, 1.2],
    [600, 1.3],
    [899, 1.3],
    [900, 1.5],
    [1299, 1.5],
    [1300, 1.7],
    [1999, 1.7],
    [2000, 1.8],
    [2999, 1.8],
    [3000, 2.0],
    [10000, 2.0],
  ])("%d人 → %f", (entryCount, expected) => {
    expect(getEntryCoefficient(entryCount)).toBe(expected);
  });
});

describe("ITP（入賞ライン）", () => {
  it.each([
    [100, 15],
    [299, 44],
    [300, 45],
    [500, 75],
    [1000, 150],
  ])("%d人 → %d位", (entryCount, expected) => {
    expect(calculateItp(entryCount)).toBe(expected);
  });

  it("エントリー数が少なくても最低1になる", () => {
    expect(calculateItp(1)).toBe(1);
    expect(calculateItp(6)).toBe(1);
  });
});

describe("固定順位係数（1位〜6位）", () => {
  const itp = 100;
  it.each([
    [1, 1.0],
    [2, 0.9],
    [3, 0.82],
    [4, 0.75],
    [5, 0.68],
    [6, 0.62],
  ])("%d位 → %f", (position, expected) => {
    expect(getPositionCoefficient(position, itp)).toBe(expected);
  });
});

describe("7位以下の順位係数", () => {
  const itp = 15; // 100人エントリー相当

  it("7位の係数が6位の係数より小さく、0.10より大きい", () => {
    const seventh = getPositionCoefficient(7, itp);
    expect(seventh).not.toBeNull();
    expect(seventh!).toBeLessThan(0.62);
    expect(seventh!).toBeGreaterThan(0.1);
  });

  it("ITP最下位の係数が0.10になる", () => {
    expect(getPositionCoefficient(itp, itp)).toBeCloseTo(0.1, 10);
  });

  it("順位が下がるほど係数が単調減少する", () => {
    for (let position = 7; position < itp; position++) {
      const current = getPositionCoefficient(position, itp);
      const next = getPositionCoefficient(position + 1, itp);
      expect(current).not.toBeNull();
      expect(next).not.toBeNull();
      expect(next!).toBeLessThan(current!);
    }
  });

  it("ITPを超えた順位は入賞圏外（係数null）になる", () => {
    expect(getPositionCoefficient(itp + 1, itp)).toBeNull();
  });

  it("ITPが7のとき、7位（最下位）の係数が0.10になる", () => {
    expect(getPositionCoefficient(7, 7)).toBeCloseTo(0.1, 10);
  });
});

describe("境界値：ITPが6以下の場合", () => {
  it("ITP以内は固定係数を使用する（40人 → ITP6位）", () => {
    const itp = calculateItp(40);
    expect(itp).toBe(6);
    expect(getPositionCoefficient(6, itp)).toBe(0.62);
    expect(getPositionCoefficient(1, itp)).toBe(1.0);
  });

  it("ITPを超えた順位は0ポイントになる", () => {
    const result = calculateTournamentPoint({
      tournamentRank: "D",
      entryCount: 40,
      finalPosition: 7,
    });
    expect(result.status).toBe("out-of-prize");
    expect(result.point).toBe(0);
  });

  it("ITPが1の場合、1位のみ入賞（2人 → ITP1位）", () => {
    const itp = calculateItp(2);
    expect(itp).toBe(1);
    expect(getPositionCoefficient(1, itp)).toBe(1.0);
    expect(getPositionCoefficient(2, itp)).toBeNull();
  });
});

describe("バリデーション", () => {
  it("エントリー数0を拒否する", () => {
    expect(validateEntryCount("0").valid).toBe(false);
  });

  it("順位0を拒否する", () => {
    expect(validateFinalPosition("0", 100).valid).toBe(false);
  });

  it("順位がエントリー数を超える場合を拒否する", () => {
    expect(validateFinalPosition("101", 100).valid).toBe(false);
    expect(validateFinalPosition("100", 100).valid).toBe(true);
  });

  it("小数を拒否する", () => {
    expect(validateEntryCount("100.5").valid).toBe(false);
    expect(validateFinalPosition("1.5", 100).valid).toBe(false);
  });

  it("空欄を安全に処理する", () => {
    expect(validateEntryCount("").valid).toBe(false);
    expect(validateFinalPosition("  ", 100).valid).toBe(false);
  });

  it("数値以外を拒否する", () => {
    expect(validateEntryCount("abc").valid).toBe(false);
    expect(validateEntryCount("-5").valid).toBe(false);
    expect(validateEntryCount("1e3").valid).toBe(false);
    expect(validateEntryCount("１００").valid).toBe(false);
  });
});

describe("計算例（手計算値との一致）", () => {
  it("Sランク・100人・1位 → 200", () => {
    const result = calculateTournamentPoint({
      tournamentRank: "S",
      entryCount: 100,
      finalPosition: 1,
    });
    expect(result.point).toBeCloseTo(200, 10);
  });

  it("Bランク・300人・2位 → 118.8", () => {
    const result = calculateTournamentPoint({
      tournamentRank: "B",
      entryCount: 300,
      finalPosition: 2,
    });
    expect(result.point).toBeCloseTo(118.8, 10);
  });

  it("Dランク・3,000人・1位 → 80", () => {
    const result = calculateTournamentPoint({
      tournamentRank: "D",
      entryCount: 3000,
      finalPosition: 1,
    });
    expect(result.point).toBeCloseTo(80, 10);
  });

  it("Bランク・300人・ITP最下位（45位）→ 120 × 1.1 × 0.10 = 13.2", () => {
    const result = calculateTournamentPoint({
      tournamentRank: "B",
      entryCount: 300,
      finalPosition: 45,
    });
    expect(result.status).toBe("in-the-prize");
    expect(result.point).toBeCloseTo(13.2, 10);
  });

  it("入賞圏外は0ポイント（Bランク・300人・46位）", () => {
    const result = calculateTournamentPoint({
      tournamentRank: "B",
      entryCount: 300,
      finalPosition: 46,
    });
    expect(result.status).toBe("out-of-prize");
    expect(result.point).toBe(0);
  });
});

describe("端数処理（formatTournamentPoint）", () => {
  const point = 92.456;

  it("小数第2位まで表示", () => {
    expect(formatTournamentPoint(point, "decimal2")).toBe("92.46");
    expect(formatTournamentPoint(92.4, "decimal2")).toBe("92.40");
  });

  it("小数第1位まで表示", () => {
    expect(formatTournamentPoint(point, "decimal1")).toBe("92.5");
  });

  it("四捨五入して整数表示", () => {
    expect(formatTournamentPoint(92.5, "round")).toBe("93");
    expect(formatTournamentPoint(92.4, "round")).toBe("92");
  });

  it("小数点以下切り捨て", () => {
    expect(formatTournamentPoint(92.99, "floor")).toBe("92");
  });

  it("非数値でNaNを表示しない", () => {
    expect(formatTournamentPoint(Number.NaN, "decimal2")).toBe("0");
    expect(formatTournamentPoint(Number.POSITIVE_INFINITY, "floor")).toBe("0");
  });
});
