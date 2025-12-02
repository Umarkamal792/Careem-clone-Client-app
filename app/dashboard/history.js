import React, { useEffect, useState } from "react";
import { View, Text, FlatList, StyleSheet, ActivityIndicator, TouchableOpacity, Alert } from "react-native";
import { db, auth } from "../../firebase/config";
import { ref, onValue, remove } from "firebase/database";

export default function History() {
  const [rides, setRides] = useState(null);
  const user = auth.currentUser;

  useEffect(() => {
    const rRef = ref(db, "rides");
    const unsub = onValue(rRef, (snapshot) => {
      const val = snapshot.val() || {};
      const all = Object.keys(val).map((k) => ({ id: k, ...val[k] }));
      const my = all.filter((r) => r.clientId === (user?.uid || "guest"));
      my.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
      setRides(my);
    });

    return () => unsub();
  }, []);

  if (!rides) return <ActivityIndicator style={{ marginTop: 40 }} />;

  const handleRemoveRide = (rideId) => {
    Alert.alert(
      "Remove Ride",
      "Are you sure you want to remove this ride?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Yes",
          style: "destructive",
          onPress: async () => {
            try {
              await remove(ref(db, `rides/${rideId}`));
              Alert.alert("Ride removed successfully");
            } catch (e) {
              Alert.alert("Error", e.message);
            }
          },
        },
      ]
    );
  };

  return (
    <View style={h.container}>
      <Text style={h.title}>Rides History</Text>
      <FlatList
        data={rides}
        keyExtractor={(i) => i.id}
        renderItem={({ item }) => (
          <View style={h.card}>
            <Text style={h.row}><Text style={{ fontWeight: "700" }}>From:</Text> {item.pickup?.name}</Text>
            <Text style={h.row}><Text style={{ fontWeight: "700" }}>To:</Text> {item.destination?.name}</Text>
            <Text style={h.row}><Text style={{ fontWeight: "700" }}>Car:</Text> {item.car?.title}</Text>
            <Text style={h.row}><Text style={{ fontWeight: "700" }}>Status:</Text> {item.status}</Text>
            <Text style={h.row}><Text style={{ fontWeight: "700" }}>Requested:</Text> {new Date(item.createdAt).toLocaleString()}</Text>

            <TouchableOpacity style={h.removeBtn} onPress={() => handleRemoveRide(item.id)}>
              <Text style={h.removeText}>Remove</Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </View>
  );
}

const h = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: "#fff" },
  title: { fontSize: 22, fontWeight: "700", color: "#2DBF5B", marginBottom: 12 },
  card: { backgroundColor: "#fafafa", padding: 12, borderRadius: 10, marginBottom: 10 },
  row: { marginTop: 6, color: "#333" },
  removeBtn: { marginTop: 10, padding: 8, backgroundColor: "#ff4444", borderRadius: 8, alignItems: "center" },
  removeText: { color: "#fff", fontWeight: "700" },
});
