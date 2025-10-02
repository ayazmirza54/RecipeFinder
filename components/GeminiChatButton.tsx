import React, { useState } from "react";
import {
    ActivityIndicator,
    Modal,
    ScrollView,
    StyleProp,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
    ViewStyle,
} from "react-native";
import { askGeminiForRecipes, type GeminiRecipeResult } from "../utils/api";

type Props = {
    style?: StyleProp<ViewStyle>;
    defaultPrompt?: string;
};

export default function GeminiChatButton({ style, defaultPrompt }: Props) {
    const [visible, setVisible] = useState(false);
    const [prompt, setPrompt] = useState(
        defaultPrompt ?? "Suggest a simple dinner recipe using seasonal vegetables."
    );
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<GeminiRecipeResult | null>(null);
    const [error, setError] = useState<string | null>(null);

    const handleAskGemini = async () => {
        const trimmed = prompt.trim();
        if (!trimmed) {
            return;
        }

        setLoading(true);
        setError(null);

        try {
            const response = await askGeminiForRecipes(trimmed);
            setResult(response);
        } catch (err) {
            const message = err instanceof Error ? err.message : "Failed to reach Gemini.";
            setError(message);
        } finally {
            setLoading(false);
        }
    };

    const handleClose = () => {
        setVisible(false);
        setLoading(false);
    };

    return (
        <>
            <TouchableOpacity
                accessibilityRole="button"
                style={[styles.fab, style]}
                onPress={() => setVisible(true)}
                activeOpacity={0.85}
            >
                <Text style={styles.fabLabel}>AI</Text>
            </TouchableOpacity>

            <Modal
                transparent
                animationType="slide"
                visible={visible}
                onRequestClose={handleClose}
            >
                <View style={styles.backdrop}>
                    <View style={styles.sheet}>
                        <View style={styles.headerRow}>
                            <Text style={styles.title}>Gemini Recipe Chat</Text>
                            <TouchableOpacity onPress={handleClose} style={styles.closeBtn}>
                                <Text style={styles.closeLabel}>Close</Text>
                            </TouchableOpacity>
                        </View>

                        <Text style={styles.helperText}>
                            Describe what you would like to cook and Gemini will suggest tailored recipes.
                        </Text>

                        <TextInput
                            value={prompt}
                            onChangeText={setPrompt}
                            placeholder="e.g. Quick vegetarian lunch without nuts"
                            style={styles.input}
                            multiline
                            numberOfLines={3}
                            textAlignVertical="top"
                            editable={!loading}
                        />

                        <TouchableOpacity
                            onPress={handleAskGemini}
                            style={[styles.askBtn, (!prompt.trim() || loading) && styles.askBtnDisabled]}
                            disabled={!prompt.trim() || loading}
                        >
                            {loading ? (
                                <ActivityIndicator color="#ffffff" />
                            ) : (
                                <Text style={styles.askLabel}>Ask Gemini</Text>
                            )}
                        </TouchableOpacity>

                        {error ? <Text style={styles.error}>{error}</Text> : null}

                        <ScrollView style={styles.responseScroll} contentContainerStyle={styles.responseContent}>
                            {result ? (
                                <View>
                                    {result.recipes.map((recipe, index) => (
                                        <View key={`${recipe.title}-${index}`} style={styles.recipeCard}>
                                            <Text style={styles.recipeTitle}>{recipe.title}</Text>
                                            {recipe.description ? (
                                                <Text style={styles.recipeDescription}>{recipe.description}</Text>
                                            ) : null}

                                            {recipe.ingredients ? (
                                                <View style={styles.section}>
                                                    <Text style={styles.sectionHeader}>Ingredients</Text>
                                                    {recipe.ingredients.map((item, idx) => (
                                                        <Text key={`${recipe.title}-ing-${idx}`} style={styles.listItem}>
                                                            • {item}
                                                        </Text>
                                                    ))}
                                                </View>
                                            ) : null}

                                            {recipe.steps ? (
                                                <View style={styles.section}>
                                                    <Text style={styles.sectionHeader}>Steps</Text>
                                                    {recipe.steps.map((item, idx) => (
                                                        <Text key={`${recipe.title}-step-${idx}`} style={styles.listItem}>
                                                            {idx + 1}. {item}
                                                        </Text>
                                                    ))}
                                                </View>
                                            ) : null}
                                        </View>
                                    ))}
                                </View>
                            ) : (
                                <Text style={styles.placeholder}>No suggestions yet. Ask Gemini for inspiration.</Text>
                            )}
                        </ScrollView>
                    </View>
                </View>
            </Modal>
        </>
    );
}

const styles = StyleSheet.create({
    fab: {
        position: "absolute",
        bottom: 32,
        right: 24,
        backgroundColor: "#1e293b",
        width: 56,
        height: 56,
        borderRadius: 28,
        alignItems: "center",
        justifyContent: "center",
        shadowColor: "#000",
        shadowOpacity: 0.2,
        shadowRadius: 6,
        shadowOffset: { width: 0, height: 4 },
        elevation: 4,
    },
    fabLabel: {
        color: "#fff",
        fontWeight: "700",
        letterSpacing: 1,
    },
    backdrop: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.4)",
        justifyContent: "flex-end",
    },
    sheet: {
        backgroundColor: "#ffffff",
        paddingTop: 16,
        paddingHorizontal: 20,
        paddingBottom: 24,
        borderTopLeftRadius: 16,
        borderTopRightRadius: 16,
        maxHeight: "88%",
    },
    headerRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 8,
    },
    title: {
        fontSize: 18,
        fontWeight: "700",
        color: "#0f172a",
    },
    closeBtn: {
        paddingHorizontal: 12,
        paddingVertical: 6,
    },
    closeLabel: {
        color: "#334155",
        fontWeight: "600",
    },
    helperText: {
        color: "#475569",
        marginBottom: 12,
    },
    input: {
        borderWidth: 1,
        borderColor: "#cbd5f5",
        borderRadius: 10,
        paddingHorizontal: 12,
        paddingVertical: 10,
        marginBottom: 12,
        minHeight: 76,
        fontSize: 15,
    },
    askBtn: {
        backgroundColor: "#1e40af",
        paddingVertical: 12,
        borderRadius: 10,
        alignItems: "center",
        marginBottom: 12,
    },
    askBtnDisabled: {
        opacity: 0.5,
    },
    askLabel: {
        color: "#fff",
        fontWeight: "700",
        fontSize: 16,
    },
    error: {
        color: "#dc2626",
        marginBottom: 8,
    },
    responseScroll: {
        maxHeight: 360,
    },
    responseContent: {
        paddingBottom: 12,
    },
    placeholder: {
        color: "#94a3b8",
        textAlign: "center",
    },
    recipeCard: {
        borderWidth: 1,
        borderColor: "#e2e8f0",
        borderRadius: 12,
        padding: 14,
        marginBottom: 12,
        backgroundColor: "#f8fafc",
    },
    recipeTitle: {
        fontSize: 16,
        fontWeight: "700",
        color: "#0f172a",
        marginBottom: 6,
    },
    recipeDescription: {
        color: "#475569",
        marginBottom: 10,
    },
    section: {
        marginBottom: 10,
    },
    sectionHeader: {
        fontWeight: "700",
        color: "#0f172a",
        marginBottom: 4,
    },
    listItem: {
        color: "#1f2937",
        marginBottom: 4,
    },
});