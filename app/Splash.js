import React, { useEffect } from "react";
import { View, Text, ActivityIndicator, StyleSheet } from "react-native";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../firebase/config";
import { router } from "expo-router";

export default function Splash() {
  useEffect(() => {
    const t = setTimeout(() => {
      onAuthStateChanged(auth, (user) => {
        if (user) router.replace("/dashboard/pickup");
        else router.replace("/screens/Login");
      });
    }, 1200);

    return () => clearTimeout(t);
  }, []);

  return (
    <View style={s.container}>
      <Text style={s.logo}>Careem Clone</Text>
      <ActivityIndicator size="large" color="#2DBF5B" style={{ marginTop: 20 }} />
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#fff" },
  logo: { fontSize: 32, fontWeight: "800", color: "#2DBF5B" }
});
