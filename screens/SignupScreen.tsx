import React, { useState } from "react";
import { View, Text, TextInput, Button, StyleSheet, Alert } from "react-native";

type SignupScreenProps = {
    onSignupSuccess: () => void;
    onSwitchToLogin: () => void;
};

export default function SignupScreen({ onSignupSuccess, onSwitchToLogin }: SignupScreenProps) {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const handleSignup = () => {
        if (email && password) {
            Alert.alert("Signup Success", "Account created!");
            onSignupSuccess();
        } else {
            Alert.alert("Error", "Please enter both email and password");
        }
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Sign Up</Text>
            <TextInput
                style={styles.input}
                placeholder="Email"
                autoCapitalize="none"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
            />
            <TextInput
                style={styles.input}
                placeholder="Password"
                secureTextEntry
                value={password}
                onChangeText={setPassword}
            />
            <Button title="Create Account" onPress={handleSignup} />
            <Button title="Already have an account? Login" onPress={onSwitchToLogin} color="gray" />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, justifyContent: "center", padding: 24 },
    title: { fontSize: 24, fontWeight: "bold", marginBottom: 20, textAlign: "center" },
    input: {
        fontSize: 16,
        padding: 10,
        marginVertical: 8,
        borderWidth: 1,
        borderColor: "#ccc",
        borderRadius: 6,
    },
});
