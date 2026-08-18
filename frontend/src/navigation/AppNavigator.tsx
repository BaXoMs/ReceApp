import React, { useEffect } from "react";
import { Platform } from "react-native";
import * as NavigationBar from "expo-navigation-bar";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import TabNavigator from "./TabNavigator";
import SubcategoriasScreen from "../screens/SubcategoriasScreen";
import RecetasListScreen from "../screens/RecetasListScreen";
import RecetaDetalleScreen from "../screens/RecetaDetalleScreen";
import CrearRecetaScreen from "../screens/CrearRecetaScreen";
import ImportarTextoScreen from "../screens/ImportarTextoScreen";

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  useEffect(() => {
    if (Platform.OS === "android") {
      NavigationBar.setVisibilityAsync("hidden");
    }
  }, []);

  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Main"
        screenOptions={{
          headerStyle: { backgroundColor: "#F0F3F8" },
          headerTintColor: "#2D3748",
          headerShadowVisible: false,
        }}
      >
        <Stack.Screen
          name="Main"
          component={TabNavigator}
          options={{ headerShown: false }}
        />

        <Stack.Screen
          name="Subcategorias"
          component={SubcategoriasScreen}
          options={{ title: "" }}
        />
        <Stack.Screen name="RecetasList" component={RecetasListScreen} />
        <Stack.Screen name="RecetaDetalle" component={RecetaDetalleScreen} />
        <Stack.Screen name="CrearReceta" component={CrearRecetaScreen} options={{ headerShown: false, presentation: "modal" }} />
        <Stack.Screen name="ImportarTexto" component={ImportarTextoScreen} options={{ headerShown: false, presentation: "modal" }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
