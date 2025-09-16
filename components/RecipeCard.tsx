// components/RecipeCard.tsx
import React from "react";
import { TouchableOpacity, Image, Text, View, StyleSheet } from "react-native";
import type { Meal } from "../types/recipes";

type Props = {
    meal: Meal;
    onPress: () => void;
    isFavorited?: boolean;
    onToggleFavorite?: () => void;
};

export default function RecipeCard({ meal, onPress, isFavorited, onToggleFavorite }: Props) {
    return (
        <TouchableOpacity style={styles.card} onPress={onPress}>
            <Image source={{ uri: meal.strMealThumb }} style={styles.thumb} />
            <View style={{ flex: 1 }}>
                <Text style={styles.name} numberOfLines={2}>{meal.strMeal}</Text>
            </View>
            {isFavorited !== undefined && onToggleFavorite && (
                <TouchableOpacity onPress={onToggleFavorite}>
                    <Text style={styles.heart}>{isFavorited ? "❤️" : "🤍"}</Text>
                </TouchableOpacity>
            )}
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    card: {
        flexDirection: "row", alignItems: "center",
        paddingVertical: 10, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: "#eee"
    },
    thumb: { width: 64, height: 64, borderRadius: 8, marginRight: 12, backgroundColor: "#f3f3f3" },
    name: { fontSize: 16, flexShrink: 1, marginRight: 10 },
    heart: { fontSize: 22, marginLeft: 6 }
});
