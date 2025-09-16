import React, { useState } from "react";
import AnimatedSplash from "./screens/AnimatedSplash";
import GuestRecipeListScreen from "./screens/GuestRecipeListScreen";
import UserRecipeListScreen from "./screens/UserRecipeListScreen";
import { TouchableOpacity, Text } from "react-native";

export default function App() {
    const [showSplash, setShowSplash] = useState(true);
    const [user, setUser] = useState<{ username: string } | null>(null);

    if (showSplash) {
        return <AnimatedSplash onAnimationEnd={() => setShowSplash(false)} />;
    }

    if (user) {
        // Logged-in user screen
        return (
            <UserRecipeListScreen
                username={user.username}
                onLogout={() => setUser(null)}
            />
        );
    }

    // Guest screen with a button to simulate login for testing
    return (
        <>
            <GuestRecipeListScreen />
            <TouchableOpacity
                style={{
                    position: "absolute",
                    bottom: 40,
                    right: 20,
                    paddingHorizontal: 12,
                    paddingVertical: 10,
                    backgroundColor: "#b79d2a",
                    borderRadius: 8,
                }}
                onPress={() => setUser({ username: "DemoUser" })}
            >
                <Text style={{ color: "white", fontWeight: "bold" }}>Simulate Login</Text>
            </TouchableOpacity>
        </>
    );
}

// import React, { useState } from "react";
// import { View, Text, StyleSheet } from "react-native";
// import AnimatedSplash from "./screens/AnimatedSplash";
// import GuestRecipeListScreen from "./screens/GuestRecipeListScreen";
//
// export default function App() {
//     const [showSplash, setShowSplash] = useState(true);
//
//     return showSplash ? (
//         <AnimatedSplash onAnimationEnd={() => setShowSplash(false)} />
//     ) : (
//         <GuestRecipeListScreen />
//     );
// }
