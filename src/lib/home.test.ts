import { describe, expect, it } from "vitest";
import { calorieStatus, waterGlasses } from "./home";

describe("calorieStatus", () => {
  it("shows calories left under the target", () => {
    expect(calorieStatus(820, 2000)).toMatchObject({ hasTarget: true, left: 1180, over: 0, progress: 0.41 });
  });
  it("never shows negative calories left once over the target", () => {
    expect(calorieStatus(2150, 2000)).toMatchObject({ left: 0, over: 150, progress: 1 });
  });
  it("has no progress when the person set no target", () => {
    expect(calorieStatus(500, null)).toMatchObject({ hasTarget: false, left: null, progress: 0 });
  });
});

describe("waterGlasses", () => {
  it("splits the water target into 250 ml glasses", () => {
    expect(waterGlasses(750, 2000)).toEqual({ filled: 3, total: 8, extra: 0 });
  });
  it("counts glasses beyond the target as extra", () => {
    expect(waterGlasses(2500, 2000)).toEqual({ filled: 10, total: 8, extra: 2 });
  });
});
