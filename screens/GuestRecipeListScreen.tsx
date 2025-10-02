import React, {useEffect, useState} from "react";
import {
    FlatList,
    Image,
    SafeAreaView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
    ActivityIndicator,
    ScrollView
} from "react-native";
import type {Meal} from "../types/recipes";
import {searchMeals} from "../utils/api";
import GeminiChatButton from "../components/GeminiChatButton";
import * as Linking from 'expo-linking';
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

export default function GuestRecipeListScreen() {
    const [query, setQuery] = useState("vegan");
    const [loading, setLoading] = useState(false);
    const [meals, setMeals] = useState<Meal[]>([]);
    const [selected, setSelected] = useState<Meal | null>(null);

    const categoryColors: Record<string, string> = {
        "Vegetarian": "#22c55e",
        "Non Veg": "#ef4444",
        "Eggitarian": "#fbbf24"
    };
    const pillColor = categoryColors[selected?.strCategory || ""] || "#64748b";


    const runSearch = async () => {
        setLoading(true);
        try {
            const results = await searchMeals(query);
            setMeals(results);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        runSearch();
    }, []);


    if (selected) {
        const ingredients = getIngredientsAndMeasures(selected);
        return (
            <SafeAreaView style={styles.safe}>
                <ScrollView contentContainerStyle={styles.scrollContent}>
                    <View style={styles.inner}>
                        <TouchableOpacity
                            activeOpacity={0.8}
                            onPress={() => setSelected(null)}
                            style={[styles.backBtn, {marginBottom: 12}]} // add bottom margin
                        >
                            <Text style={styles.backIcon}>â†</Text>
                            <Text style={styles.backLabel}>Back to results</Text>
                        </TouchableOpacity>

                        <Image source={{uri: selected.strMealThumb}} style={styles.detailImage}/>

                        <View style={styles.categoryRow}>
                            <View style={[styles.categoryPill, {backgroundColor: pillColor}]}>
                                <Text style={styles.categoryLabel}>{selected.strCategory}</Text>
                            </View>
                        </View>

                        <View style={styles.nameRow}>
                            <Text style={styles.title}>{selected.strMeal}</Text>
                            {selected.strArea ? (
                                <View style={styles.areaBadge}>
                                    <Text style={styles.areaLabel}>{selected.strArea}</Text>
                                </View>
                            ) : null}
                        </View>

                        {selected.strTags && (
                            <View style={styles.tagsWrap}>
                                {selected.strTags.split(",").map((tag, idx) => (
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
                                    â€¢ {measure ? `${measure} ` : ''}{ingredient}
                                </Text>
                            ))}
                        </View>

                        <Text style={styles.instructions}>{selected.strInstructions}
                        </Text>
                        {selected.strYoutube ? (
                            <TouchableOpacity
                                style={styles.youtubeBtn}
                                onPress={() => Linking.openURL(selected.strYoutube)}
                            >
                                <Text style={styles.youtubeBtnText}>[ â–¶ï¸Ž ] Watch on YouTube</Text>
                            </TouchableOpacity>
                        ) : null}
                        {/*<View style={{marginTop: 8}}>*/}
                        {/*    <TouchableOpacity*/}
                        {/*        activeOpacity={0.8}*/}
                        {/*        onPress={() => setSelected(null)}*/}
                        {/*        style={styles.backBtn}*/}
                        {/*    >*/}
                        {/*        <Text style={styles.backIcon}>â†</Text>*/}
                        {/*        <Text style={styles.backLabel}>Back to results</Text>*/}
                        {/*    </TouchableOpacity>*/}
                        {/*</View>*/}
                    </View>
                </ScrollView>\r\n                <GeminiChatButton style={styles.chatButton} />\r\n            </SafeAreaView>
        );
    }


    return (
        <SafeAreaView style={styles.safe}>
            <View style={styles.inner}>
                <Text style={styles.header}>Recipe Finder (Guest)</Text>
                <TextInput
                    value={query}
                    onChangeText={setQuery}
                    placeholder="Search recipes (e.g., pasta)"
                    style={styles.input}
                    returnKeyType="search"
                    onSubmitEditing={runSearch}
                />
                {loading ? (
                    <ActivityIndicator size="large"/>
                ) : (
                    <FlatList
                        data={meals}
                        keyExtractor={(m) => m.idMeal}
                        contentContainerStyle={styles.listContent}
                        renderItem={({item}) => (
                            <TouchableOpacity style={styles.card} onPress={() => setSelected(item)}>
                                <Image source={{uri: item.strMealThumb}} style={styles.thumb}/>
                                <Text style={styles.name}>{item.strMeal}</Text>
                            </TouchableOpacity>
                        )}
                        ListEmptyComponent={<Text style={styles.muted}>No results. Try another search.</Text>}
                    />
                )}
            </View>\r\n            <GeminiChatButton style={styles.chatButton} />\r\n        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safe: {flex: 1, backgroundColor: "#fff"},
    inner: {flex: 1, paddingHorizontal: 16, paddingTop: 8},
    header: {fontSize: 22, fontWeight: "700", marginBottom: 12},
    input: {
        borderWidth: 1, borderColor: "#ddd", borderRadius: 8,
        paddingHorizontal: 12, paddingVertical: 10, marginBottom: 10,
    },
    listContent: {paddingBottom: 12},
    card: {
        flexDirection: "row", alignItems: "center",
        paddingVertical: 10, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: "#eee",
    },
    thumb: {width: 64, height: 64, borderRadius: 8, marginRight: 12, backgroundColor: "#f3f3f3"},
    name: {fontSize: 16, flexShrink: 1},
    muted: {color: "#777", textAlign: "center", marginTop: 20},
    detailImage: {width: "100%", height: 240, borderRadius: 8, marginBottom: 12, backgroundColor: "#f3f3f3"},
    title: {fontSize: 20, fontWeight: "700", marginBottom: 8},
    link: {color: "#2e7dd7", fontWeight: "600"},
    instructions: {fontSize: 14, flexShrink: 1},
    backBtn: {
        flexDirection: "row",
        alignItems: "center",
        alignSelf: "flex-start",
        paddingHorizontal: 14,
        marginTop: 10,
        paddingVertical: 10,
        backgroundColor: "#b79d2a",
        borderRadius: 999,
        gap: 6,
        shadowColor: "#000",
        shadowOpacity: 0.08,
        shadowRadius: 6,
        shadowOffset: {width: 0, height: 3},
        elevation: 2, // Android
    },
    backIcon: {fontSize: 16, color: "#111827"},
    backLabel: {fontSize: 15, fontWeight: "600", color: "#111827"},
    categoryRow: {alignItems: "flex-start", marginTop: 8, marginBottom: 8},
    categoryPill: {
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 12,
        backgroundColor: "#64748b",
        alignSelf: "flex-start",
    },
    categoryLabel: {color: "#fff", fontWeight: "600", fontSize: 14},

    nameRow: {flexDirection: "row", alignItems: "center", gap: 8, marginTop: 12},
    areaBadge: {
        backgroundColor: "#e0e7ff",
        borderRadius: 8,
        paddingHorizontal: 8,
        paddingVertical: 2,
        marginLeft: 8,
    },
    areaLabel: {color: "#374151", fontSize: 13, fontWeight: "600"},

    tagsWrap: {flexDirection: "row", flexWrap: "wrap", gap: 6, marginVertical: 8},
    tagPill: {
        borderWidth: 1,
        borderColor: "#d1d5db",
        borderRadius: 10,
        paddingHorizontal: 8,
        paddingVertical: 2,
        backgroundColor: "#f9fafb",
    },
    tagLabel: {fontSize: 12, color: "#374151", fontWeight: "bold"},
    ingredientWrap: {marginTop: 16, marginBottom: 10},
    ingredientHeader: {fontWeight: '700', fontSize: 17, marginBottom: 6, color: '#222'},
    ingredientLine: {fontSize: 15, marginBottom: 2, color: '#444'},

    youtubeBtn: {
        marginTop: 16,
        alignSelf: 'flex-start',
        backgroundColor: '#FF0000',
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 8,
    },
    youtubeBtnText:{
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 15,
        letterSpacing: 0.5,},
    scrollContent: {paddingHorizontal: 16, paddingBottom: 30},
    chatButton: {bottom: 32, left: 24, right: undefined},
});
