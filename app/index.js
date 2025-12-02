import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialIcons } from "@expo/vector-icons";

export default function Index() {
  return (
    <SafeAreaView style={s.container}>
      <View style={s.top}>
        <MaterialIcons name="local-taxi" size={78} color="#2DBF5B" />
        <Text style={s.brand}>Careem Clone</Text>
        <Text style={s.tag}>Fast • Reliable • Local</Text>
      </View>

      <View style={s.card}>
        <Text style={s.cardTitle}>Welcome</Text>
        <Text style={s.cardText}>Login or Sign up to start booking rides</Text>

        <TouchableOpacity style={s.primary} onPress={() => router.push("/screens/Login")}>
          <Text style={s.primaryText}>Login</Text>
        </TouchableOpacity>

        <TouchableOpacity style={s.ghost} onPress={() => router.push("/screens/Signup")}>
          <Text style={s.ghostText}>Sign up</Text>
        </TouchableOpacity>
      </View>

      <Text style={s.footer}>By continuing you accept the terms & privacy</Text>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", justifyContent: "space-between", padding: 24 },
  top: { alignItems: "center", marginTop: 40 },
  brand: { fontSize: 28, fontWeight: "800", color: "#2DBF5B", marginTop: 8 },
  tag: { color: "#666", marginTop: 6 },
  card: { backgroundColor: "#fafafa", borderRadius: 18, padding: 20, elevation: 3 },
  cardTitle: { fontSize: 20, fontWeight: "700", marginBottom: 6 },
  cardText: { color: "#666", marginBottom: 18 },
  primary: { backgroundColor: "#2DBF5B", padding: 14, borderRadius: 12, alignItems: "center", marginBottom: 12 },
  primaryText: { color: "#fff", fontWeight: "700" },
  ghost: { padding: 12, borderRadius: 12, alignItems: "center" },
  ghostText: { color: "#2DBF5B", fontWeight: "700" },
  footer: { textAlign: "center", color: "#aaa", marginBottom: 12 }
});
