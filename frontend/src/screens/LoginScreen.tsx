import React, { useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, Switch, KeyboardAvoidingView, Platform, ScrollView } from "react-native";
import NeumorphicInput from "../components/NeumorphicInput";
import NeumorphicButton from "../components/NeumorphicButton";

const BG_COLOR = "#F0F3F8";

export default function LoginScreen({ navigation }: any) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [savePassword, setSavePassword] = useState(false);

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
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
            onPress={() => navigation.navigate("Categorias")} 
          />
        </View>

        <Text style={styles.orText}>Or</Text>

        <View style={styles.socialContainer}>
          <NeumorphicButton title="Continue with Google" onPress={() => {}} style={styles.googleBtn} />
        </View>

        <TouchableOpacity onPress={() => navigation.navigate("SignUp")} style={styles.footerContainer}>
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
    padding: 25,
    justifyContent: "center",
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
