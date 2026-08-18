import React, { useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, Switch, KeyboardAvoidingView, Platform, ScrollView, Alert } from "react-native";
import { Feather } from "@expo/vector-icons";
import NeumorphicInput from "../components/NeumorphicInput";
import NeumorphicButton from "../components/NeumorphicButton";
import { useAuth } from "../context/AuthContext";

const BG_COLOR = "#F0F3F8";

export default function LoginScreen({ navigation }: any) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [savePassword, setSavePassword] = useState(false);
  const { login } = useAuth();

  const handleLogin = async () => {
    if (email.trim() === "" || password.trim() === "") {
      Alert.alert(
        "Campos requeridos",
        "Por favor ingresa tu correo y contraseña.",
        [
          { text: "Cancelar", style: "cancel" },
          { text: "Registrarme", onPress: () => navigation.navigate("SignUpAuth") }
        ]
      );
      return;
    }
    
    try {
      await login(email, password);
    } catch (err: any) {
      Alert.alert("Error de inicio de sesión", err.message);
    }
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* Botón flotante de retroceso */}
      <TouchableOpacity 
        style={styles.backButton} 
        onPress={() => navigation.canGoBack() ? navigation.goBack() : navigation.navigate("Main")}
      >
        <Feather name="chevron-left" size={28} color="#FF6B6B" />
      </TouchableOpacity>

      <ScrollView contentContainerStyle={styles.scroll}>

        <Text style={styles.title}>Login Account</Text>

        <NeumorphicInput
          placeholder="Email or username"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
        />
        
        <NeumorphicInput
          placeholder="Password"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        <View style={styles.row}>
          <View style={styles.checkboxContainer}>
            <Switch 
              value={savePassword} 
              onValueChange={setSavePassword}
              trackColor={{ false: "#D1D9E6", true: "#FF6B6B" }}
              thumbColor={BG_COLOR}
            />
            <Text style={styles.text}>Save Password</Text>
          </View>
          <TouchableOpacity>
            <Text style={styles.linkText}>Forgot Password?</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.buttonContainer}>
          <NeumorphicButton 
            title="Login to Account" 
            primary 
            onPress={handleLogin} 
          />
        </View>

        <Text style={styles.orText}>Or</Text>

        <View style={styles.socialContainer}>
          <NeumorphicButton title="Continue with Google" onPress={() => {}} style={styles.googleBtn} />
        </View>

        <TouchableOpacity onPress={() => navigation.navigate("SignUpAuth")} style={styles.footerContainer}>
          <Text style={styles.text}>
            Don't have an account? <Text style={styles.linkText}>Sign Up</Text>
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BG_COLOR,
  },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: 25,
    paddingBottom: 25,
    paddingTop: 80, // Espacio para el botón de retroceso
    justifyContent: "center",
  },
  backButton: {
    position: "absolute",
    top: Platform.OS === "ios" ? 50 : 30,
    left: 20,
    zIndex: 10,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: BG_COLOR,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#C4D0E0",
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 0.8,
    shadowRadius: 5,
    elevation: 4,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 40,
    color: '#2D3748',
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 30,
    marginTop: 10,
  },
  checkboxContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  buttonContainer: {
    marginBottom: 30,
  },
  orText: {
    textAlign: "center",
    marginBottom: 30,
    color: "#A0AABF",
    fontWeight: "600",
  },
  socialContainer: {
    flexDirection: "row",
    justifyContent: "center",
    marginBottom: 40,
  },
  googleBtn: {
    width: "100%",
  },
  footerContainer: {
    alignItems: "center",
  },
  text: {
    marginLeft: 8,
    color: '#4A5568',
    fontWeight: "500",
  },
  linkText: {
    color: "#FF6B6B",
    fontWeight: "bold",
  },
});
