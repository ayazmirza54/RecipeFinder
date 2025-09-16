// import React, { useEffect } from "react";
// import * as WebBrowser from "expo-web-browser";
// import { View, Button } from "react-native";
// import { makeRedirectUri, useAuthRequest } from "expo-auth-session";
//
// WebBrowser.maybeCompleteAuthSession();
//
// const discovery = {
//     authorizationEndpoint: "https://accounts.spotify.com/authorize",
//     tokenEndpoint: "https://accounts.spotify.com/api/token",
// };
//
// const clientId = "YOUR_SPOTIFY_CLIENT_ID";
// const redirectUri = makeRedirectUri({ scheme: "exp" });
//
// export default function LoginScreen() {
//     const [request, response, promptAsync] = useAuthRequest(
//         {
//             clientId,
//             scopes: ["user-read-email"],
//             usePKCE: false,
//             redirectUri,
//         },
//         discovery
//     );
//
//     useEffect(() => {
//         if (response?.type === "success") {
//             const { code } = response.params;
//             // Handle code: exchange it for access token
//         }
//     }, [response]);
//
//     return (
//         <View>
//             <Button title="Sign in with Spotify" onPress={() => promptAsync()} />
//         </View>
//     );
// }
import React, { useEffect } from "react";
import { View, Text, Button, StyleSheet, Alert } from "react-native";
import * as WebBrowser from "expo-web-browser";
import { makeRedirectUri, useAuthRequest } from "expo-auth-session";

WebBrowser.maybeCompleteAuthSession();

const discovery = {
    authorizationEndpoint: "https://accounts.spotify.com/authorize",
    tokenEndpoint: "https://accounts.spotify.com/api/token",
};

const clientId = "cacee35ca2d34c65a9db60f8c25dfaad"; // Your Spotify client ID here
const redirectUri = "exp://192.168.1.3:8081"; // Replace with your actual redirect URI

type LoginScreenProps = {
    onLogin: () => void;
    onSwitchToSignup: () => void;
};

export default function LoginScreen({ onLogin, onSwitchToSignup }: LoginScreenProps) {
    const [request, response, promptAsync] = useAuthRequest(
        {
            clientId,
            scopes: ["user-read-email"],
            responseType: "code",
            usePKCE: false,
            redirectUri,
        },
        discovery
    );

    useEffect(() => {
        if (response?.type === "success") {
            Alert.alert("Spotify Login Success!", "You are now logged in with Spotify.");
            onLogin();
        } else if (response?.type === "error") {
            Alert.alert("Spotify Login Failed", "Please try again.");
        }
    }, [response]);

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Sign In</Text>
            <Button
                title="Sign in with Spotify"
                onPress={() => promptAsync()}
                disabled={!request}
                color="#1DB954"
            />
            <Button
                title="Don't have an account? Sign Up"
                onPress={onSwitchToSignup}
                color="gray"
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#fff" },
    title: { fontSize: 24, fontWeight: "bold", marginBottom: 20 },
});
