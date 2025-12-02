import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, KeyboardAvoidingView, Platform } from "react-native";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../../firebase/config";
import { router } from "expo-router";

export default function Login() {
  const [email,setEmail] = useState("");
  const [password,setPassword] = useState("");

  const handleLogin = () => {
    if(!email || !password) return Alert.alert("Missing", "Please enter email and password.");
    const emailRegex = /\S+@\S+\.\S+/;
    if (!emailRegex.test(email)) return Alert.alert("Invalid Email", "Enter a valid email.");

    signInWithEmailAndPassword(auth, email, password)
      .then(()=> router.replace("/dashboard/pickup"))
      .catch(e => {
        if (e.code === "auth/user-not-found") Alert.alert("Not found", "No user with this email.");
        else if (e.code === "auth/wrong-password") Alert.alert("Wrong password", "Password incorrect.");
        else Alert.alert("Login failed", e.message);
      });
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS==="ios"?"padding":"height"} style={styles.container}>
      <Text style={styles.title}>Login</Text>
      <TextInput placeholder="Email" value={email} onChangeText={setEmail} style={styles.input} keyboardType="email-address" placeholderTextColor="#999" />
      <TextInput placeholder="Password" secureTextEntry value={password} onChangeText={setPassword} style={styles.input} placeholderTextColor="#999" />
      <TouchableOpacity style={styles.btn} onPress={handleLogin}><Text style={styles.btnText}>Login</Text></TouchableOpacity>
      <TouchableOpacity onPress={() => router.push("/screens/Signup")}><Text style={styles.link}>Don't have an account? Sign up</Text></TouchableOpacity>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container:{flex:1, padding:24, justifyContent:"center", backgroundColor:"#fff"},
  title:{fontSize:28, fontWeight:"700", color:"#2DBF5B", marginBottom:12},
  input:{borderWidth:1, borderColor:"#eee", padding:12, borderRadius:10, marginBottom:12},
  btn:{backgroundColor:"#2DBF5B", padding:14, borderRadius:10, alignItems:"center"},
  btnText:{color:"#fff", fontWeight:"700"},
  link:{color:"#2DBF5B", textAlign:"center", marginTop:12}
});
