// components/RecipeDetailView.tsx
import React from "react";
import {
    View, Text, Image, StyleSheet, TouchableOpacity, ScrollView
} from "react-native";
import type {Meal} from "../types/recipes";
import * as Linking from "expo-linking";

function getIngredientsAndMeasures(recipe: Meal) {
    let results = [];
    for (let i = 1; i <= 20; i++) {
        const ingredient = recipe[`strIngredient${i}` as keyof Meal];
        const measure = recipe[`strMeasure${i}` as keyof Meal];
        if (ingredient && ingredient.trim() && ingredient !== "") {
            results.push({ingredient: ingredient.trim(), measure: (measure || "").trim()});
        }
    }
    return results;
}

type Props = {
    meal: Meal;
    onBack: () => void;
    isFavorited: boolean;
    onToggleFavorite: () => void;
};

const categoryColors: Record<string, string> = {
    "Vegetarian": "#22c55e", "Non Veg": "#ef4444", "Eggitarian": "#fbbf24"
};

export default function RecipeDetailView({meal, onBack, isFavorited, onToggleFavorite}: Props) {
    const pillColor = categoryColors[meal.strCategory] || "#64748b";
    const ingredients = getIngredientsAndMeasures(meal);

    return (
        <ScrollView contentContainerStyle={styles.scrollContent}>
            <TouchableOpacity
                activeOpacity={0.8} onPress={onBack}
                style={[styles.backBtn, {marginBottom: 12}]}
            >
                <Text style={styles.backIcon}>←</Text>
                <Text style={styles.backLabel}>Back to results</Text>
            </TouchableOpacity>

            <Image source={{uri: meal.strMealThumb}} style={styles.detailImage}/>

            <View style={styles.categoryRow}>
                <View style={[styles.categoryPill, {backgroundColor: pillColor}]}>
                    <Text style={styles.categoryLabel}>{meal.strCategory}</Text>
                </View>
                <TouchableOpacity onPress={onToggleFavorite} style={{marginLeft: 14}}>
                    <Text style={{fontSize: 22}}>{isFavorited ? "❤️" : "🤍"}</Text>
                </TouchableOpacity>
            </View>

            <View style={styles.nameRow}>
                <Text style={styles.title}>{meal.strMeal}</Text>
                {meal.strArea ? (
                    <View style={styles.areaBadge}>
                        <Text style={styles.areaLabel}>{meal.strArea}</Text>
                    </View>
                ) : null}
            </View>
            {meal.strTags && (
                <View style={styles.tagsWrap}>
                    {meal.strTags.split(',').map((tag, idx) => (
                        <View style={styles.tagPill} key={tag.trim() + idx}>
                            <Text style={styles.tagLabel}>{tag.trim()}</Text>
                        </View>
                    ))}
                </View>
            )}

            <View style={styles.ingredientWrap}>
                <Text style={styles.ingredientHeader}>Ingredients</Text>
                {ingredients.map(({ingredient, measure}, idx) => (
                    <Text key={idx} style={styles.ingredientLine}>
                        • {measure ? `${measure} ` : ""}{ingredient}
                    </Text>
                ))}
            </View>

            <Text style={styles.instructions}>{meal.strInstructions}</Text>

            {meal.strYoutube ? (
                <TouchableOpacity
                    style={styles.youtubeBtn}
                    onPress={() => Linking.openURL(meal.strYoutube)}
                >
                    <Text style={styles.youtubeBtnText}>▶ Watch on YouTube</Text>
                </TouchableOpacity>
            ) : null}
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    scrollContent: {paddingHorizontal: 16, paddingBottom: 30, paddingTop: 16},
    title: {
        fontSize: 20,
        fontWeight: "700",
        marginBottom: 8,
    },
    backBtn: {
        flexDirection: "row",
        alignItems: "center",
        alignSelf: "flex-start",
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 999,
        backgroundColor: "#f5f5f5",
        gap: 6
    },
    backIcon: {fontSize: 16, color: "#111827"},
    backLabel: {fontSize: 15, fontWeight: "600", color: "#111827"},
    detailImage: {width: "100%", height: 220, borderRadius: 8, marginBottom: 12, backgroundColor: "#f3f3f3"},
    categoryRow: {flexDirection: "row", alignItems: "center", marginTop: 8, marginBottom: 8},
    categoryPill: {
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 12,
        backgroundColor: "#64748b",
        alignSelf: "flex-start"
    },
    categoryLabel: {color: "#fff", fontWeight: "600", fontSize: 14},
    nameRow: {flexDirection: "row", alignItems: "center", gap: 8, marginTop: 10},
    areaBadge: {backgroundColor: "#e0e7ff", borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2, marginLeft: 8},
    areaLabel: {color: "#374151", fontSize: 13, fontWeight: "600"},
    tagsWrap: {flexDirection: "row", flexWrap: "wrap", gap: 6, marginVertical: 8},
    tagPill: {
        borderWidth: 1,
        borderColor: "#d1d5db",
        borderRadius: 10,
        paddingHorizontal: 8,
        paddingVertical: 2,
        backgroundColor: "#f9fafb"
    },
    tagLabel: {fontSize: 12, color: "#374151", fontWeight: "bold"},
    ingredientWrap: {marginTop: 16, marginBottom: 10},
    ingredientHeader: {fontWeight: '700', fontSize: 17, marginBottom: 6, color: '#222'},
    ingredientLine: {fontSize: 15, marginBottom: 2, color: '#444'},
    instructions: {fontSize: 14, flexShrink: 1, marginBottom: 18},
    youtubeBtn: {
        marginTop: 8,
        alignSelf: 'flex-start',
        backgroundColor: '#FF0000',
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 8
    },
    youtubeBtnText: {color: '#fff', fontWeight: 'bold', fontSize: 15, letterSpacing: 0.5}
});
