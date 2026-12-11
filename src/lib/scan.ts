import { scaleNutrients, sumNutrients, type FoodRecord, type LoggedItem, type Nutrients } from "./nutrition";

export type ScanEdit = {
  candidateId: string | null;
  grams: number;
  included: boolean;
};

export type ScannedFood = {
  name: string;
  cookingMethod: string;
  estimatedGrams: number;
  candidates: FoodRecord[];
};

export type ScanPortion = LoggedItem & { displayName: string };

export function scanCandidateId(food: Pick<FoodRecord, "source" | "id">) {
  return `${food.source}:${food.id}`;
}

export function clampScanGrams(grams: number) {
  return Number.isFinite(grams) ? Math.min(2000, Math.max(1, Math.round(grams))) : 1;
}

export function initialScanEdits(items: ScannedFood[]): ScanEdit[] {
  return items.map((item) => {
    const candidate = item.candidates[0];
    return {
      candidateId: candidate ? scanCandidateId(candidate) : null,
      grams: clampScanGrams(item.estimatedGrams),
      included: !!candidate,
    };
  });
}

export function getScanNutrition(items: ScannedFood[], edits: ScanEdit[]): { portions: ScanPortion[]; totals: Nutrients } {
  const portions = items.flatMap((item, index) => {
    const edit = edits[index];
    if (!edit?.included || !edit.candidateId) return [];
    const food = item.candidates.find((candidate) => scanCandidateId(candidate) === edit.candidateId);
    if (!food) return [];
    const grams = clampScanGrams(edit.grams);
    return [{
      name: item.name,
      displayName: food.name,
      source: food.source,
      sourceId: food.id,
      grams,
      cookingMethod: item.cookingMethod,
      estimated: true,
      nutrients: scaleNutrients(food.per100g, grams),
    }];
  });
  return { portions, totals: sumNutrients(portions.map((portion) => portion.nutrients)) };
}