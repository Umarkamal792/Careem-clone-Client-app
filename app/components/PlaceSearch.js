import React, { useState } from "react";
import { View, TextInput, FlatList, Text, TouchableOpacity, StyleSheet } from "react-native";
import axios from "axios";
import { FOURSQUARE_CLIENT_ID, FOURSQUARE_CLIENT_SECRET, FOURSQUARE_VERSION } from "../../config/foursquare";

export default function PlaceSearch({ placeholder = "Search place", onSelect }) {
  const [q, setQ] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  const searchPlaces = async (text) => {
    setQ(text);
    if (!text || text.length < 2) {
      setResults([]);
      return;
    }

    setLoading(true);
    try {
      // Use coordinates of Karachi as default or you can pass from parent
      const ll = "24.8607,67.0011";

      const res = await axios.get("https://api.foursquare.com/v2/venues/search", {
        params: {
          client_id: FOURSQUARE_CLIENT_ID,
          client_secret: FOURSQUARE_CLIENT_SECRET,
          v: FOURSQUARE_VERSION,
          ll,
          query: text,
          limit: 6
        }
      });

      const venues = res.data.response.venues || [];
      const parsed = venues.map((v) => ({
        id: v.id,
        name: v.name,
        address: v.location?.formattedAddress?.join(", ") || v.location?.address || "",
        lat: v.location?.lat,
        lng: v.location?.lng
      }));

      setResults(parsed);
    } catch (e) {
      console.warn("Foursquare v2 error", e.response?.status, e.response?.data);
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={s.container}>
      <TextInput
        placeholder={placeholder}
        value={q}
        onChangeText={searchPlaces}
        style={s.input}
      />
      {loading && <Text style={s.loading}>Searching...</Text>}
      <FlatList
        keyboardShouldPersistTaps="handled"
        data={results}
        keyExtractor={(i) => i.id}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={s.item}
            onPress={() => {
              setQ(item.name);
              setResults([]);
              onSelect && onSelect({ name: item.name, lat: item.lat, lng: item.lng, address: item.address });
            }}
          >
            <Text style={s.itemTitle}>{item.name}</Text>
            <Text style={s.itemSub}>{item.address}</Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const s = StyleSheet.create({
  container: { marginBottom: 10 },
  input: { borderWidth: 1, borderColor: "#eee", padding: 10, borderRadius: 8, marginBottom: 6 },
  loading: { color: "#666", marginBottom: 6 },
  item: { padding: 10, borderRadius: 8, backgroundColor: "#fff", borderColor: "#eee", borderWidth: 1, marginBottom: 6 },
  itemTitle: { fontWeight: "700" },
  itemSub: { color: "#666", marginTop: 4, fontSize: 12 },
});
