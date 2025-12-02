import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";

const CARS = [
  { id: "standard", title: "Standard", price: 1, description: "Affordable everyday rides" },
  { id: "premium", title: "Premium", price: 1.6, description: "Comfy & fast" },
  { id: "xl", title: "XL", price: 1.2, description: "More space" },
];

export default function CarSelector({ selected, onSelect }) {
  return (
    <View style={c.container}>
      <Text style={c.title}>Choose car</Text>
      <View style={c.row}>
        {CARS.map((car) => {
          const active = selected?.id === car.id;
          return (
            <TouchableOpacity key={car.id} style={[c.card, active && c.active]} onPress={() => onSelect(car)}>
              <Text style={[c.cardTitle, active && c.activeText]}>{car.title}</Text>
              <Text style={c.cardSub}>{car.description}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const c = StyleSheet.create({
  container: { paddingHorizontal: 16, paddingBottom: 16 },
  title: { fontSize: 16, fontWeight: "700", marginBottom: 8 },
  row: { flexDirection: "row", justifyContent: "space-between" },
  card: { backgroundColor: "#fff", padding: 12, borderRadius: 10, width: "30%", borderWidth: 1, borderColor: "#eee" },
  active: { backgroundColor: "#2DBF5B" },
  cardTitle: { fontWeight: "700", textAlign: "center" },
  activeText: { color: "#fff" },
  cardSub: { fontSize: 11, color: "#666", marginTop: 6, textAlign: "center" },
});
