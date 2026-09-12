import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { View, StyleSheet } from "react-native";
import { Feather } from "@expo/vector-icons";

import HomeScreen from "../screens/HomeScreen";
import RecetasScreen from "../screens/RecetasScreen";
import BuscarScreen from "../screens/BuscarScreen";
import FavoritosScreen from "../screens/FavoritosScreen";
import CosteoScreen from "../screens/CosteoScreen";
import ProfileStack from "./ProfileStack";

const Tab = createBottomTabNavigator();
const BG = "#F0F3F8";
const ACCENT = "#FF6B6B";
const MUTED = "#A0AABF";

export default function TabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: BG, shadowColor: "transparent", elevation: 0 },
        headerTintColor: "#2D3748",
        headerShown: false, // Cada pantalla maneja su propio header visual
        tabBarStyle: {
          backgroundColor: BG,
          borderTopWidth: 0,
          elevation: 0,
          height: 80,
          paddingBottom: 20,
          paddingTop: 8,
          shadowColor: "#C4D0E0",
          shadowOffset: { width: 0, height: -6 },
          shadowOpacity: 0.4,
          shadowRadius: 12,
        },
        tabBarActiveTintColor: ACCENT,
        tabBarInactiveTintColor: MUTED,
        tabBarShowLabel: true,
      }}
    >
      <Tab.Screen
        name="Inicio"
        component={HomeScreen}
        options={{ tabBarIcon: ({ color, size }) => <Feather name="home" size={size} color={color} /> }}
      />
      <Tab.Screen
        name="Buscar"
        component={BuscarScreen}
        options={{ tabBarIcon: ({ color, size }) => <Feather name="search" size={size} color={color} /> }}
      />
      <Tab.Screen
        name="Recetas"
        component={RecetasScreen}
        options={{ tabBarIcon: ({ color, size }) => <Feather name="book-open" size={size} color={color} /> }}
      />
      <Tab.Screen
        name="Costeo"
        component={CosteoScreen}
        options={{ tabBarIcon: ({ color, size }) => <Feather name="dollar-sign" size={size} color={color} /> }}
      />
      <Tab.Screen
        name="Favoritos"
        component={FavoritosScreen}
        options={{ tabBarIcon: ({ color, size }) => <Feather name="heart" size={size} color={color} /> }}
      />
      <Tab.Screen
        name="Perfil"
        component={ProfileStack}
        options={{ tabBarIcon: ({ color, size }) => <Feather name="user" size={size} color={color} /> }}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({});
