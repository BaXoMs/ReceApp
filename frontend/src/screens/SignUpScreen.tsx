import React, { useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, Switch, KeyboardAvoidingView, Platform, ScrollView, Alert } from "react-native";
import { Feather } from "@expo/vector-icons";
import NeumorphicInput from "../components/NeumorphicInput";
import NeumorphicButton from "../components/NeumorphicButton";
import { useAuth } from "../context/AuthContext";

const BG_COLOR = "#F0F3F8";

export default function SignUpScreen({ navigation }: any) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [gender, setGender] = useState<"hombre" | "mujer" | null>(null);
  const [agreeTerms, setAgreeTerms] = useState(false);
  const { register } = useAuth();
  
  const handleRegister = async () => {
    if (!fullName || !email || !password || !confirmPassword) {
      Alert.alert("Campos requeridos", "Por favor completa todos los campos.");
      return;
    }
    
    if (password !== confirmPassword) {
      Alert.alert("Error", "Las contraseñas no coinciden.");
      return;
    }
    
    if (!agreeTerms) {
      Alert.alert("Términos", "Debes aceptar los términos y condiciones para continuar.");
      return;
    }
    
    try {
      await register({
        nombre: fullName,
        email: email.trim(),
        password,
        genero: gender || undefined
      });
    } catch (err: any) {
      Alert.alert("Error de registro", err.message);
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

        <Text style={styles.title}>Sign Up</Text>

        <NeumorphicInput
          placeholder="Full Name"
          value={fullName}
          onChangeText={setFullName}
        />

        <NeumorphicInput
          placeholder="Email Address"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
        />

        <NeumorphicInput
          placeholder="Phone Number"
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
        />

        <NeumorphicInput
          placeholder="Password"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        <NeumorphicInput
          placeholder="Confirm Password"
          secureTextEntry
          value={confirmPassword}
          onChangeText={setConfirmPassword}
        />

        <View style={styles.genderContainer}>
          <Text style={styles.genderLabel}>Género</Text>
          <View style={styles.genderRow}>
            <TouchableOpacity 
              style={[styles.genderBtn, gender === "hombre" && styles.genderActive]}
              onPress={() => setGender("hombre")}
            >
              <Feather name="user" size={18} color={gender === "hombre" ? "#FFF" : "#A0AABF"} />
              <Text style={[styles.genderText, gender === "hombre" && styles.genderTextActive]}>Hombre</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.genderBtn, gender === "mujer" && styles.genderActive]}
              onPress={() => setGender("mujer")}
            >
              <Feather name="user" size={18} color={gender === "mujer" ? "#FFF" : "#A0AABF"} />
              <Text style={[styles.genderText, gender === "mujer" && styles.genderTextActive]}>Mujer</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.checkboxContainer}>
          <Switch 
            value={agreeTerms} 
            onValueChange={setAgreeTerms}
            trackColor={{ false: "#D1D9E6", true: "#FF6B6B" }}
            thumbColor={BG_COLOR}
          />
          <Text style={styles.text}>Agree with Terms & Conditions</Text>
        </View>

        <View style={styles.buttonContainer}>
          <NeumorphicButton 
            title="Create Account" 
            primary 
            onPress={handleRegister} 
          />
        </View>

        <Text style={styles.orText}>Or</Text>

        <View style={styles.socialContainer}>
          <NeumorphicButton title="Continue with Google" onPress={() => {}} style={styles.googleBtn} />
        </View>

        <TouchableOpacity onPress={() => navigation.navigate("LoginAuth")} style={styles.footerContainer}>
          <Text style={styles.text}>
            Already have an account? <Text style={styles.linkText}>Login</Text>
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
    marginTop: 20,
    color: '#2D3748',
  },
  genderContainer: {
    marginBottom: 20,
  },
  genderLabel: {
    fontSize: 14,
    color: "#4A5568",
    fontWeight: "600",
    marginLeft: 10,
    marginBottom: 8,
  },
  genderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 15,
  },
  genderBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: BG_COLOR,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#D1D9E6",
    gap: 8,
  },
  genderActive: {
    backgroundColor: "#FF6B6B",
    borderColor: "#FF6B6B",
    shadowColor: "#FF6B6B",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 3,
  },
  genderText: {
    fontSize: 14,
    color: "#A0AABF",
    fontWeight: "600",
  },
  genderTextActive: {
    color: "#FFF",
  },
  checkboxContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 30,
    marginTop: 10,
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
    marginBottom: 30,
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
