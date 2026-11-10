// Curated meal ideas. Nutrition is computed on the server from the listed
// FAO/INFOODS ingredient records and gram amounts — never typed in by hand.

export type MealIdeaComponent = { faoId: string; grams: number; label: string };

export type MealIdea = {
  id: string;
  title: string;
  subtitle: string;
  cuisine: string;
  image: "jollof" | "egusi" | "toast" | "bowl" | "smoothie";
  tags: ("vegan" | "vegetarian" | "protein" | "low_carb" | "breakfast")[];
  allergens: string[];
  components: MealIdeaComponent[];
};

export const MEAL_IDEAS: MealIdea[] = [
  {
    id: "tomato-rice-chicken-dodo",
    title: "Tomato rice, grilled chicken & dodo",
    subtitle: "A lighter take on a Nigerian favourite",
    cuisine: "Nigerian",
    image: "jollof",
    tags: ["protein"],
    allergens: [],
    components: [
      { faoId: "01_135", grams: 200, label: "Boiled white rice" },
      { faoId: "04_066", grams: 15, label: "Tomato paste" },
      { faoId: "04_021", grams: 40, label: "Fresh tomato" },
      { faoId: "07_029", grams: 120, label: "Grilled chicken, skinless" },
      { faoId: "02_084", grams: 70, label: "Fried ripe plantain" },
    ],
  },
  {
    id: "melon-seed-soup-yam",
    title: "Melon seed soup & boiled yam",
    subtitle: "Egusi-style with spinach and tilapia",
    cuisine: "West African",
    image: "egusi",
    tags: ["protein"],
    allergens: ["fish"],
    components: [
      { faoId: "06_035", grams: 30, label: "Ground melon seed" },
      { faoId: "04_118", grams: 80, label: "Spinach, cooked" },
      { faoId: "09_089", grams: 90, label: "Tilapia, boiled" },
      { faoId: "11_004", grams: 10, label: "Red palm oil" },
      { faoId: "02_020", grams: 180, label: "Boiled yam" },
    ],
  },
  {
    id: "avocado-egg-toast",
    title: "Avocado & egg toast",
    subtitle: "Wholemeal bread, creamy avocado",
    cuisine: "International",
    image: "toast",
    tags: ["vegetarian", "breakfast"],
    allergens: ["gluten", "egg"],
    components: [
      { faoId: "01_048", grams: 70, label: "Wholemeal bread" },
      { faoId: "05_002", grams: 60, label: "Avocado" },
      { faoId: "08_002", grams: 50, label: "Boiled egg" },
    ],
  },
  {
    id: "grilled-fish-bowl",
    title: "Grilled fish & avocado bowl",
    subtitle: "Bright, fresh, high in protein",
    cuisine: "International",
    image: "bowl",
    tags: ["protein", "low_carb"],
    allergens: ["fish"],
    components: [
      { faoId: "09_091", grams: 130, label: "Grilled tuna" },
      { faoId: "05_002", grams: 60, label: "Avocado" },
      { faoId: "04_032", grams: 70, label: "Cucumber" },
      { faoId: "04_021", grams: 70, label: "Tomato" },
      { faoId: "03_007", grams: 60, label: "Boiled cowpeas" },
    ],
  },
  {
    id: "fruit-yoghurt-bowl",
    title: "Fruit & yoghurt bowl",
    subtitle: "Banana, mango, oats and honey",
    cuisine: "International",
    image: "smoothie",
    tags: ["vegetarian", "breakfast"],
    allergens: ["dairy", "gluten"],
    components: [
      { faoId: "10_005", grams: 150, label: "Plain whole yoghurt" },
      { faoId: "05_028", grams: 80, label: "Banana" },
      { faoId: "05_015", grams: 60, label: "Mango" },
      { faoId: "01_101", grams: 30, label: "Rolled oats" },
      { faoId: "13_001", grams: 10, label: "Honey" },
    ],
  },
];

/** Filter ideas by a user's diet and allergies. */
export function ideasForProfile(
  ideas: MealIdea[],
  prefs: { diet?: string[] | null; allergies?: string[] | null },
): MealIdea[] {
  const diet = (prefs.diet ?? []).map((d) => d.toLowerCase());
  const allergies = (prefs.allergies ?? []).map((a) => a.toLowerCase());
  return ideas.filter((i) => {
    if (allergies.some((a) => i.allergens.includes(a))) return false;
    if (diet.includes("vegan") && !i.tags.includes("vegan")) return false;
    if (diet.includes("vegetarian") && !(i.tags.includes("vegetarian") || i.tags.includes("vegan"))) return false;
    return true;
  });
}
