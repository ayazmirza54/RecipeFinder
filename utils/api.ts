import type { Meal, MealSearchResponse } from "../types/recipes";

export async function searchMeals(q: string): Promise<Meal[]> {
    const res = await fetch(`https://www.themealdb.com/api/json/v1/1/search.php?s=${encodeURIComponent(q)}`);
    const data: MealSearchResponse = await res.json();
    return data.meals ?? [];
}
