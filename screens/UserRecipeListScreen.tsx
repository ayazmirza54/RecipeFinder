import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {useEffect, useState} from 'react';
import {
    SafeAreaView,
    StyleSheet,
    View,
    Text,
    TextInput,
    FlatList,
    ActivityIndicator,
    TouchableOpacity,
    Image
} from "react-native";
import type {Meal} from "../types/recipes";
import {searchMeals} from "../utils/api";
import RecipeCard from "../components/RecipeCard";
import RecipeDetailView from "../components/RecipeDetailView";

type Props = { username: string; onLogout: () => void; };

export default function UserRecipeListScreen({username, onLogout}: Props) {

    const FAVORITES_KEY = 'user_favorites';

    const [query, setQuery] = useState("Salad");
    const [loading, setLoading] = useState(false);
    const [meals, setMeals] = useState<Meal[]>([]);
    const [favorites, setFavorites] = useState<Meal[]>([]);
    const [selected, setSelected] = useState<Meal | null>(null);

    useEffect(() => {
        runSearch();
    }, []);

    useEffect(() => {
        // Load favorites on mount
        const loadFavorites = async () => {
            try {
                const jsonValue = await AsyncStorage.getItem(FAVORITES_KEY);
                if (jsonValue != null) {
                    setFavorites(JSON.parse(jsonValue));
                }
            } catch (e) {
                console.error("Failed to load favorites", e);
            }
        };
        loadFavorites();
    }, []);

// Whenever favorites change, save them
    useEffect(() => {
        const saveFavorites = async () => {
            try {
                await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
            } catch (e) {
                console.error("Failed to save favorites", e);
            }
        };
        saveFavorites();
    }, [favorites]);


    const runSearch = async () => {
        setLoading(true);
        try {
            const results = await searchMeals(query);
            setMeals(results);
        } finally {
            setLoading(false);
        }
    };

    const isFavorited = (meal: Meal) => favorites.some(fav => fav.idMeal === meal.idMeal);
    const toggleFavorite = (meal: Meal) => {
        setFavorites(favs =>
            favs.some(fav => fav.idMeal === meal.idMeal)
                ? favs.filter(fav => fav.idMeal !== meal.idMeal)
                : [...favs, meal]
        );
    };

    // Show detail if chosen
    if (selected) {
        return (
            <SafeAreaView style={styles.safe}>
                <RecipeDetailView
                    meal={selected}
                    onBack={() => setSelected(null)}
                    isFavorited={isFavorited(selected)}
                    onToggleFavorite={() => toggleFavorite(selected)}
                />
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.safe}>
            <View style={styles.inner}>
                {/* Profile header */}
                <View style={styles.headerRow}>
                    <Text style={styles.header}>Welcome, {username}!</Text>
                    <TouchableOpacity onPress={onLogout} style={styles.logoutBtn}>
                        <Text style={styles.logoutLabel}>Logout</Text>
                    </TouchableOpacity>
                </View>

                {/* Search bar */}
                <TextInput
                    value={query}
                    onChangeText={setQuery}
                    placeholder="Search recipes (e.g., pasta)"
                    style={styles.input}
                    returnKeyType="search"
                    onSubmitEditing={runSearch}
                />

                {/* Favorites section */}
                {favorites.length > 0 && (
                    <View style={styles.favSection}>
                        <Text style={styles.favHeader}>Your Favorites</Text>
                        <FlatList
                            data={favorites}
                            horizontal
                            renderItem={({item}) => (
                                <TouchableOpacity onPress={() => setSelected(item)} style={styles.favCard}>
                                    <Image source={{uri: item.strMealThumb}} style={styles.favThumb}/>
                                    <Text numberOfLines={2} style={styles.favName}>{item.strMeal}</Text>
                                </TouchableOpacity>
                            )}
                            keyExtractor={item => item.idMeal}
                            showsHorizontalScrollIndicator={false}
                        />
                    </View>
                )}

                {/* Main recipe list */}
                {loading ? (
                    <ActivityIndicator size="large"/>
                ) : (
                    <FlatList
                        data={meals}
                        keyExtractor={(m) => m.idMeal}
                        contentContainerStyle={styles.listContent}
                        renderItem={({item}) => (
                            <RecipeCard
                                meal={item}
                                onPress={() => setSelected(item)}
                                isFavorited={isFavorited(item)}
                                onToggleFavorite={() => toggleFavorite(item)}
                            />
                        )}
                        ListEmptyComponent={<Text style={styles.muted}>No results. Try another search.</Text>}
                    />
                )}
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safe: {flex: 1, backgroundColor: "#fff"},
    inner: {flex: 1, paddingHorizontal: 16, paddingTop: 8},
    headerRow: {flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 12},
    header: {fontSize: 22, fontWeight: "700"},
    logoutBtn: {paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8, backgroundColor: "#f5f5f5"},
    logoutLabel: {color: "#444", fontWeight: "bold"},
    input: {
        borderWidth: 1,
        borderColor: "#ddd",
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 10,
        marginBottom: 8
    },
    favSection: {marginBottom: 10},
    favHeader: {fontWeight: "bold", fontSize: 15, marginBottom: 3},
    favCard: {marginRight: 10, alignItems: "center", width: 70},
    favThumb: {width: 56, height: 56, borderRadius: 8},
    favName: {fontSize: 12, width: 70, textAlign: "center"},
    listContent: {paddingBottom: 12},
    muted: {color: "#777", textAlign: "center", marginTop: 20},
});
