import React, { useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, Switch, KeyboardAvoidingView, Platform, ScrollView } from "react-native";
import NeumorphicInput from "../components/NeumorphicInput";
import NeumorphicButton from "../components/NeumorphicButton";

const BG_COLOR = "#F0F3F8";

export default function SignUpScreen({ navigation }: any) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [agreeTerms, setAgreeTerms] = useState(false);

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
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
            onPress={() => navigation.navigate("Categorias")} 
          />
        </View>

        <Text style={styles.orText}>Or</Text>

        <View style={styles.socialContainer}>
          <NeumorphicButton title="Continue with Google" onPress={() => {}} style={styles.googleBtn} />
        </View>

        <TouchableOpacity onPress={() => navigation.navigate("Login")} style={styles.footerContainer}>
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
    padding: 25,
    justifyContent: "center",
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 40,
    marginTop: 20,
    color: '#2D3748',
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
