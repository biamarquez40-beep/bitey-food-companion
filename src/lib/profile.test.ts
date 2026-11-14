import { describe, expect, it } from "vitest";
import { macrosFromCalories } from "./nutrition";
import { initials, listSummary, toCsv } from "./profile";

describe("macrosFromCalories", () => {
  it("splits 2000 kcal into 25% protein, 30% fat, 45% carbs", () => {
    expect(macrosFromCalories(2000)).toEqual({ protein: 125, fat: 67, carbs: 225 });
  });
});

describe("initials", () => {
  it("uses first and last name", () => expect(initials("Victor George")).toBe("VG"));
  it("falls back to the email name", () => expect(initials(null, "bia.marquez@x.com")).toBe("BM"));
});

describe("listSummary", () => {
  const opts = [{ value: "vegan", label: "Vegan" }, { value: "halal", label: "Halal" }, { value: "soy", label: "Soy" }];
  it("shows two names and counts the rest", () => expect(listSummary(["vegan", "halal", "soy"], opts, "None")).toBe("Vegan, Halal +1"));
  it("shows the empty text when nothing is chosen", () => expect(listSummary([], opts, "None added")).toBe("None added"));
});

describe("toCsv", () => {
  it("quotes values containing commas", () => {
    expect(toCsv([{ name: "Rice, beans", kcal: 400 }], ["name", "kcal"])).toBe('name,kcal\n"Rice, beans",400');
  });
});
