import React, { useEffect } from "react";
import { View, ActivityIndicator } from "react-native";
import { Slot, useRouter, useSegments } from "expo-router";
import { FontsProvider } from "../src/providers/FontsProvider";
import { AuthProvider } from "../src/providers/AuthProvider";
import { UserProvider } from "../src/providers/UserProvider";
import { initI18n } from "../i18n";
import {
  CinzelDecorative_400Regular,
  useFonts,
} from "@expo-google-fonts/cinzel-decorative";
import { Lato_400Regular } from "@expo-google-fonts/lato";
import { ContactsProvider } from "../src/providers/ContactsProvider";
import { useNotifications } from "../src/hooks/useNotifications";
import { useAuth } from "../src/hooks/useAuth";

function NotificationWrapper() {
  useNotifications();
  return <Slot />;
}

// Mientras se restaura la sesión guardada no se monta ninguna pantalla: antes las
// pantallas pedían datos sin el token todavía puesto y recibían 403. Además, sin
// sesión solo se puede estar en "/" o en /auth/*; el resto redirige al login
// (también cuando la sesión expira estando dentro de la app).
function AuthGate() {
  const { isAuthenticated, loading } = useAuth();
  const segments = useSegments();
  const router = useRouter();
  const path = segments as string[]; // en "/" viene vacío (el tipo de typedRoutes no lo contempla)
  const isPublicRoute = path.length === 0 || path[0] === "auth";

  useEffect(() => {
    if (!loading && !isAuthenticated && !isPublicRoute) {
      router.replace("/auth/login");
    }
  }, [loading, isAuthenticated, isPublicRoute]);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#F6F6F6" }}>
        <ActivityIndicator size="large" color="#6B31E8" />
      </View>
    );
  }

  return <NotificationWrapper />;
}

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    CinzelDecorative_400Regular,
    Lato_400Regular,
  });

  useEffect(() => {
    initI18n();
  }, []);

  if (!fontsLoaded) return null;

  return (
    <FontsProvider>
      <UserProvider>
        <AuthProvider>
          <ContactsProvider>
            <AuthGate />
          </ContactsProvider>
        </AuthProvider>
      </UserProvider>
    </FontsProvider>
  );
}

