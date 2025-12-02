import { Stack } from "expo-router";
export default function Layout(){
  return (
    <Stack screenOptions={{ headerShown:false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="splash" />
      <Stack.Screen name="screens/Login" />
      <Stack.Screen name="screens/Signup" />
      <Stack.Screen name="dashboard/pickup" />
      <Stack.Screen name="dashboard/history" />
    </Stack>
  );
}

