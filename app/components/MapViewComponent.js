import React, { useRef, useEffect } from "react";
import { View, StyleSheet } from "react-native";
import MapView, { Marker } from "react-native-maps";

export default function MapViewComponent({ pickup, destination, driverLocation }) {
  const mapRef = useRef();

  useEffect(() => {
    const markers = [];
    if (pickup) markers.push({ latitude: pickup.lat, longitude: pickup.lng });
    if (destination) markers.push({ latitude: destination.lat, longitude: destination.lng });
    if (driverLocation) markers.push({ latitude: driverLocation.lat, longitude: driverLocation.lng });

    if (markers.length && mapRef.current) {
      mapRef.current.fitToCoordinates(markers, { edgePadding: { top: 50, bottom: 50, left: 50, right: 50 }, animated: true });
    }
  }, [pickup, destination, driverLocation]);

  const initialRegion = {
    latitude: pickup?.lat || driverLocation?.lat || 24.8607,
    longitude: pickup?.lng || driverLocation?.lng || 67.0011,
    latitudeDelta: 0.05,
    longitudeDelta: 0.05,
  };

  return (
    <View style={s.container}>
      <MapView
        ref={mapRef}
        style={s.map}
        initialRegion={initialRegion}
        showsUserLocation={false}
      >
        {pickup && <Marker coordinate={{ latitude: pickup.lat, longitude: pickup.lng }} title="Pickup" />}
        {destination && <Marker coordinate={{ latitude: destination.lat, longitude: destination.lng }} title="Destination" />}
        {driverLocation && <Marker coordinate={{ latitude: driverLocation.lat, longitude: driverLocation.lng }} title="Driver" />}
      </MapView>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, height: 320 },
  map: { flex: 1 },
});
