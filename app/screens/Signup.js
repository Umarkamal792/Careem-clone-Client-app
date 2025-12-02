import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from "react-native";
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { auth } from "../../firebase/config"; 
import { router } from "expo-router";

export default function Signup() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSignup = () => {
    if (!name || !email || !password) 
      return Alert.alert("Missing", "Please enter name, email and password.");
    
    const emailRegex = /\S+@\S+\.\S+/;
    if (!emailRegex.test(email)) 
      return Alert.alert("Invalid Email", "Enter a valid email.");
    
    if (password.length < 6) 
      return Alert.alert("Weak password", "Password must be 6+ characters.");

    createUserWithEmailAndPassword(auth, email, password)
      .then(userCredential => {
        updateProfile(userCredential.user, { displayName: name })
          .then(() => router.replace("/dashboard/pickup"))
          .catch(e => Alert.alert("Profile Error", e.message));
      })
      .catch(e => {
        if (e.code === "auth/email-already-in-use") 
          Alert.alert("Exists", "Email already registered.");
        else 
          Alert.alert("Signup failed", e.message);
      });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Sign up</Text>
      <TextInput
        placeholder="Name"
        value={name}
        onChangeText={setName}
        style={styles.input}
        placeholderTextColor="#999"
      />
      <TextInput
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        style={styles.input}
        keyboardType="email-address"
        placeholderTextColor="#999"
      />
      <TextInput
        placeholder="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        style={styles.input}
        placeholderTextColor="#999"
      />
      <TouchableOpacity style={styles.btn} onPress={handleSignup}>
        <Text style={styles.btnText}>Create account</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => router.push("/screens/Login")}>
        <Text style={styles.link}>Already have an account? Login</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, justifyContent: "center", backgroundColor: "#fff" },
  title: { fontSize: 26, fontWeight: "700", color: "#2DBF5B", marginBottom: 12 },
  input: { borderWidth: 1, borderColor: "#eee", padding: 12, borderRadius: 10, marginBottom: 12 },
  btn: { backgroundColor: "#2DBF5B", padding: 14, borderRadius: 10, alignItems: "center" },
  btnText: { color: "#fff", fontWeight: "700" },
  link: { color: "#2DBF5B", textAlign: "center", marginTop: 12 }
});
