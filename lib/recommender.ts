export type Recipe = {
  id: string;
  title: string;
  category: "kahvalti" | "aksam";
  ingredients: string[];
  calories?: number;
  approved?: boolean;
  imageUrl?: string;
};

export function scoreByInventory(recipe: Recipe, inventory: string[]) {
  const inv = new Set(inventory.map((x) => x.toLowerCase()));
  return recipe.ingredients.reduce((s, ing) => s + (inv.has(ing.toLowerCase()) ? 1 : 0), 0);
}

export function weightedPick(recipes: Recipe[], inventory: string[]) {
  const scored = recipes
    .map((r) => ({ r, w: Math.max(1, scoreByInventory(r, inventory)) })) // en az ağırlık 1
    .filter(({ r }) => r.approved !== false); // approved yoksa true say
  if (scored.length === 0) return null;

  const total = scored.reduce((s, x) => s + x.w, 0);
  let pick = Math.random() * total;
  for (const x of scored) {
    pick -= x.w;
    if (pick <= 0) return x.r;
  }
  return scored[scored.length - 1].r; // emniyet
}
