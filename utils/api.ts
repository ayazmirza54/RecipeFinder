import Constants from "expo-constants";
import type { Meal, MealSearchResponse } from "../types/recipes";

export type GeminiRecipe = {
    title: string;
    description?: string;
    ingredients?: string[];
    steps?: string[];
};

export type GeminiRecipeResult = {
    recipes: GeminiRecipe[];
    rawText: string;
};

const GEMINI_MODEL = "gemini-2.0-flash";
const GEMINI_ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;
const ENV_KEYS = ["EXPO_PUBLIC_GEMINI_API_KEY", "GEMINI_API_KEY"] as const;

function getGeminiApiKey(): string | undefined {
    const env = (globalThis as typeof globalThis & { process?: { env?: Record<string, string | undefined> } }).process?.env;
    for (const key of ENV_KEYS) {
        const value = env?.[key];
        if (typeof value === "string" && value.trim()) {
            return value.trim();
        }
    }

    const extraSources: Array<Record<string, unknown> | undefined> = [
        (Constants as any)?.expoConfig?.extra,
        (Constants as any)?.expoGoConfig?.extra,
        (Constants as any)?.manifest2?.extra,
        (Constants as any)?.manifest?.extra,
    ];

    for (const source of extraSources) {
        if (!source) {
            continue;
        }

        for (const key of [...ENV_KEYS, "geminiApiKey"]) {
            const raw = (source as Record<string, unknown>)[key];
            if (typeof raw === "string" && raw.trim()) {
                return raw.trim();
            }
        }
    }

    return undefined;
}

function extractContentText(data: any): string {
    const parts = data?.candidates?.[0]?.content?.parts;
    if (!Array.isArray(parts)) {
        return "";
    }

    return parts
        .map((part: any) => (typeof part?.text === "string" ? part.text : ""))
        .filter(Boolean)
        .join("\n")
        .trim();
}

function normaliseGeminiRecipe(candidate: any): GeminiRecipe | null {
    if (!candidate || typeof candidate !== "object") {
        return null;
    }

    const title = typeof candidate.title === "string" ? candidate.title.trim() : "";
    if (!title) {
        return null;
    }

    const description = typeof candidate.description === "string" ? candidate.description.trim() : undefined;
    const ingredients = Array.isArray(candidate.ingredients)
        ? candidate.ingredients
              .map((entry: unknown) => (typeof entry === "string" ? entry.trim() : ""))
              .filter(Boolean)
        : undefined;
    const stepsOrInstructions = candidate.steps ?? candidate.instructions;
    const steps = Array.isArray(stepsOrInstructions)
        ? stepsOrInstructions
              .map((entry: unknown) => (typeof entry === "string" ? entry.trim() : ""))
              .filter(Boolean)
        : undefined;

    return {
        title,
        description,
        ingredients: ingredients && ingredients.length ? ingredients : undefined,
        steps: steps && steps.length ? steps : undefined,
    };
}

export async function searchMeals(q: string): Promise<Meal[]> {
    const res = await fetch(`https://www.themealdb.com/api/json/v1/1/search.php?s=${encodeURIComponent(q)}`);
    const data: MealSearchResponse = await res.json();
    return data.meals ?? [];
}

export async function askGeminiForRecipes(prompt: string): Promise<GeminiRecipeResult> {
    const apiKey = getGeminiApiKey();
    if (!apiKey) {
        throw new Error("Gemini API key is not configured. Set EXPO_PUBLIC_GEMINI_API_KEY in your environment or expo.extra.");
    }

    const response = await fetch(`${GEMINI_ENDPOINT}?key=${apiKey}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            contents: [
                {
                    role: "user",
                    parts: [
                        {
                            text: `You are a culinary assistant. Provide 3 concise recipe suggestions in JSON format. Respond with an object matching this TypeScript type: { \"recipes\": { \"title\": string; \"description\"?: string; \"ingredients\"?: string[]; \"steps\"?: string[]; }[] }. Ensure the JSON is valid and parsable. User prompt: ${prompt}`,
                        },
                    ],
                },
            ],
            generationConfig: {
                temperature: 0.7,
                responseMimeType: "application/json",
            },
        }),
    });

    if (!response.ok) {
        throw new Error(`Gemini request failed (${response.status})`);
    }

    const payload = await response.json();
    const rawText = extractContentText(payload);
    const recipes: GeminiRecipe[] = [];

    if (rawText) {
        try {
            const parsed = JSON.parse(rawText);
            const parsedRecipes = Array.isArray(parsed) ? parsed : parsed?.recipes;

            if (Array.isArray(parsedRecipes)) {
                for (const candidate of parsedRecipes) {
                    const normalised = normaliseGeminiRecipe(candidate);
                    if (normalised) {
                        recipes.push(normalised);
                    }
                }
            }
        } catch (error) {
            // Non-JSON response, fall back to raw text
        }
    }

    if (!recipes.length && rawText) {
        recipes.push({
            title: "Gemini Response",
            description: rawText,
        });
    }

    return { recipes, rawText };
}
