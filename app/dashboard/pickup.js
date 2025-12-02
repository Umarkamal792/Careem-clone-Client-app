import React, { useState, useEffect, useRef } from "react";
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator, Alert } from "react-native";
import * as Location from "expo-location";
import PlaceSearch from "../components/PlaceSearch";
import CarSelector from "../components/CarSelector";
import MapViewComponent from "../components/MapViewComponent";
import { auth, db } from "../../firebase/config";
import { ref, push, set, onValue, update } from "firebase/database";
import haversine from "haversine-distance";

export default function Pickup() {
  const user = auth.currentUser;

  const [pickup, setPickup] = useState(null);
  const [destination, setDestination] = useState(null);
  const [selectedCar, setSelectedCar] = useState({ id: "standard", title: "Standard", price: 1 });

  const [requesting, setRequesting] = useState(false);
  const [currentRideId, setCurrentRideId] = useState(null);
  const [rideData, setRideData] = useState(null);
  const [location, setLocation] = useState(null);

  const [rideFinished, setRideFinished] = useState(false);
  const rideRefRef = useRef(null);

  // GET CURRENT LOCATION
  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permission denied", "Location permission is required.");
        return;
      }
      let loc = await Location.getCurrentPositionAsync({});
      setLocation({ latitude: loc.coords.latitude, longitude: loc.coords.longitude });

      setPickup({
        name: "Current Location",
        lat: loc.coords.latitude,
        lng: loc.coords.longitude
      });
    })();
  }, []);

  // LISTEN TO RIDE UPDATES
  useEffect(() => {
    if (!currentRideId) return;
    rideRefRef.current = ref(db, `rides/${currentRideId}`);
    const unsub = onValue(rideRefRef.current, snap => {
      setRideData(snap.val() || null);
    });
    return () => unsub();
  }, [currentRideId]);

  // REQUEST RIDE
  const handleRequestRide = async () => {
    if (!pickup || !destination)
      return Alert.alert("Missing", "Please select both pickup & destination.");

    setRequesting(true);

    const ridesRef = ref(db, "rides");
    const newRideRef = push(ridesRef);
    const rideId = newRideRef.key;

    const ridePayload = {
      clientId: user?.uid || "guest",
      clientName: user?.displayName || "Guest",
      pickup,
      destination,
      car: selectedCar,
      status: "REQUESTED",
      createdAt: Date.now(),
    };

    try {
      await set(newRideRef, ridePayload);
      setCurrentRideId(rideId);
      setRideFinished(false);
      Alert.alert("Ride Requested", "Waiting for driver to accept...");
    } catch (e) {
      Alert.alert("Error", e.message);
    } finally {
      setRequesting(false);
    }
  };

  // CANCEL RIDE
  const cancelRide = async () => {
    if (!currentRideId) return;
    const rRef = ref(db, `rides/${currentRideId}`);
    await update(rRef, { status: "CANCELLED" });
    resetRide();
    Alert.alert("Ride Cancelled");
  };

  // RESET UI
  const resetRide = () => {
    setCurrentRideId(null);
    setRideData(null);
    setRideFinished(false);
    setDestination(null);
    if (location) {
      setPickup({
        name: "Current Location",
        lat: location.latitude,
        lng: location.longitude
      });
    }
  };

  // FINISH RIDE
  const finishRide = async () => {
    if (!pickup || !destination) {
      Alert.alert("Error", "Pickup or Destination missing.");
      return;
    }
    const distance = haversine(
      { lat: pickup.lat, lon: pickup.lng },
      { lat: destination.lat, lon: destination.lng }
    );
    const km = distance / 1000;
    const price = parseFloat((km * selectedCar.price).toFixed(2));

    // Update ride in Firebase so driver & client see same fare
    if (currentRideId) {
      await update(ref(db, `rides/${currentRideId}`), { status: "FINISHED", amount: price });
    }

    Alert.alert("Ride Completed", `Total Ride Amount: $${price}`);
    setRideFinished(true);
    resetRide();
  };

  const driverLocation = rideData?.driverLocation || null;
  const status = rideData?.status;

  // ETA CALCULATION
  const computeETA = (from, to) => {
    try {
      if (!from || !to) return null;
      const meters = haversine(from, to);
      const km = meters / 1000;
      const avgSpeed = 30; 
      return Math.max(1, Math.round((km / avgSpeed) * 60));
    } catch {
      return null;
    }
  };
  const eta = driverLocation ? computeETA(driverLocation, pickup) : null;

  return (
    <View style={styles.container}>
      <View style={styles.top}>
        <Text style={styles.heading}>Where to?</Text>
        <PlaceSearch placeholder="Pickup Location" onSelect={setPickup} defaultLocation={pickup} placeholderTextColor="#999" />
        <PlaceSearch placeholder="Destination" onSelect={setDestination} placeholderTextColor="#999" />
      </View>

      <CarSelector selected={selectedCar} onSelect={setSelectedCar} />

      <View style={styles.actions}>
        {!currentRideId && !rideFinished && (
          <TouchableOpacity style={styles.requestBtn} onPress={handleRequestRide}>
            {requesting ? <ActivityIndicator color="#fff" /> : <Text style={styles.requestText}>Request Ride</Text>}
          </TouchableOpacity>
        )}

        {currentRideId && !rideFinished && (
          <>
            <Text style={styles.status}>Status: {status}</Text>

            {status === "REQUESTED" && <Text style={styles.info}>Waiting for driver...</Text>}
            {status === "ACCEPTED" && driverLocation && <Text style={styles.info}>Driver arriving in ~{eta} min</Text>}

            {status === "REJECTED" && (
              <>
                <Text style={[styles.info, { color: "red", fontWeight: "700" }]}>Driver rejected your request!</Text>
                <TouchableOpacity style={styles.requestBtn} onPress={() => { resetRide(); handleRequestRide(); }}>
                  <Text style={styles.requestText}>Send Again</Text>
                </TouchableOpacity>
              </>
            )}

            {status !== "ACCEPTED" && status !== "REJECTED" && (
              <TouchableOpacity style={styles.cancelBtn} onPress={cancelRide}>
                <Text style={styles.cancelText}>Cancel Ride</Text>
              </TouchableOpacity>
            )}

            {status === "ACCEPTED" && (
              <TouchableOpacity style={styles.finishBtn} onPress={finishRide}>
                <Text style={styles.finishText}>Finish Ride</Text>
              </TouchableOpacity>
            )}
          </>
        )}

        {rideFinished && (
          <TouchableOpacity style={styles.requestBtn} onPress={handleRequestRide}>
            <Text style={styles.requestText}>New Ride</Text>
          </TouchableOpacity>
        )}
      </View>

      <MapViewComponent pickup={pickup} destination={destination} driverLocation={driverLocation} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  top: { padding: 16 },
  heading: { fontSize: 22, fontWeight: "700", color: "#2DBF5B", marginBottom: 12 },
  actions: { padding: 16, borderTopWidth: 1, borderColor: "#eee" },
  requestBtn: { backgroundColor: "#2DBF5B", padding: 14, borderRadius: 12, alignItems: "center", marginBottom: 10 },
  requestText: { color: "#fff", fontWeight: "700" },
  cancelBtn: { backgroundColor: "#fff", padding: 12, borderRadius: 12, alignItems: "center", marginTop: 10, borderWidth: 1, borderColor: "#ddd" },
  cancelText: { color: "#ff4444", fontWeight: "700" },
  finishBtn: { backgroundColor: "#2DBF5B", padding: 12, borderRadius: 12, alignItems: "center", marginTop: 12 },
  finishText: { color: "#fff", fontWeight: "700" },
  status: { fontWeight: "700", marginBottom: 6 },
  info: { color: "#555", marginBottom: 4 },
});
