import React, {useEffect, useRef, useState} from "react";
import {View, Animated, Image, Text, StyleSheet} from "react-native";

export default function AnimatedSplash({onAnimationEnd}: { onAnimationEnd: () => void }) {
    const scaleAnim = useRef(new Animated.Value(1)).current;  // Initial scale 1
    useEffect(() => {
        // Loop 3 times: scale up to 1.2 then back to 1, total ~3 seconds
        Animated.sequence([
            Animated.timing(scaleAnim, {
                toValue: 1.2,
                duration: 750,
                useNativeDriver: true,
            }),
            Animated.timing(scaleAnim, {
                toValue: 1,
                duration: 750,
                useNativeDriver: true,
            }),
        ]).start(() => {
            // Repeat two more times, then call onAnimationEnd
            Animated.sequence([
                Animated.timing(scaleAnim, {toValue: 1.2, duration: 750, useNativeDriver: true}),
                Animated.timing(scaleAnim, {toValue: 1, duration: 750, useNativeDriver: true}),
            ]).start(() => {
                Animated.sequence([
                    Animated.timing(scaleAnim, {toValue: 1.2, duration: 750, useNativeDriver: true}),
                    Animated.timing(scaleAnim, {toValue: 1, duration: 750, useNativeDriver: true}),
                ]).start(() => {
                    onAnimationEnd();
                });
            });
        });
    }, []);

    return (
        <View style={styles.container}>
            <Animated.Image
                source={require("../assets/spalsh2.png")}
                style={[styles.logo, {transform: [{scale: scaleAnim}]}]}
                resizeMode="contain"
            />
            <View>
                <Animated.Text style={[styles.Logotitle, { transform: [{ scale: scaleAnim }] }]}>
                Recipy
            </Animated.Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {flex: 1, backgroundColor: "#fff", justifyContent: "center", alignItems: "center"},
    logo: {width: 160, height: 160},
    Logotitle: {
        fontSize: 40,
        fontFamily: "Sans",
        fontWeight: "bold",
        marginTop: 5,
    },

});
