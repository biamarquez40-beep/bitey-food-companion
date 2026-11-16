import { describe, expect, it } from "vitest";
import { cleanBarcode, portionOptions } from "./discover";

describe("portionOptions", () => {
  it("puts the source's real servings first and skips duplicate weights", () => {
    const p = portionOptions({ servingSizeG: 30, servingLabel: "1 bar" }, [{ label: "1 cup", grams: 100 }]);
    expect(p.map((x) => x.grams)).toEqual([100, 30, 50, 150, 250]);
    expect(p[0]!.label).toBe("1 cup");
  });
  it("falls back to plain gram amounts when the source has no servings", () => {
    expect(portionOptions({}).map((x) => x.label)).toEqual(["100 g", "50 g", "150 g", "250 g"]);
  });
});

describe("cleanBarcode", () => {
  it("accepts a 13-digit EAN with spaces", () => expect(cleanBarcode("5 000159 484695")).toBe("5000159484695"));
  it("rejects too-short codes", () => expect(cleanBarcode("12345")).toBeNull());
});
