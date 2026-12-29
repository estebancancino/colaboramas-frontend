import React, { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Slot } from "expo-router";
import { View, Text, StyleSheet, SafeAreaView, ScrollView, Platform } from "react-native";
import { lightTheme } from "../../theme";
import AdminNav from "./AdminNav";
import TopBar from "../components/TopBar";

export default function AdminLayout() {
  const { t } = useTranslation();
  // Admin layout for authenticated tools. (dev banner removed)

  useEffect(() => {
    // On web some wrappers (expo/router or dev overlays) set body { overflow: hidden }
    // which prevents scrolling. Ensure the document body can scroll while on admin pages.
    if (Platform.OS === "web" && typeof document !== "undefined") {
      const prev = document.body.style.overflow;
      document.body.style.overflow = "auto";
      return () => {
        document.body.style.overflow = prev || "";
      };
    }
    return;
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <TopBar />
      <View style={styles.header}>
        <Text style={styles.title}>{t("admin.panelTitle")}</Text>
        <Text style={styles.subtitle}>{t("admin.panelSubtitle")}</Text>
        {/* development banner removed */}
      </View>

      {/* Slot occupies the remaining space; pages should manage their own scrolling
          (they mostly use ScrollView/FlatList). Keeping Slot inside a flex:1
          container so inner lists can scroll independently from this layout. */}
      <View style={[
        styles.content,
        // On native platforms we must allow the content area to flex so
        // that children with `flex: 1` (ScrollView/FlatList) receive a
        // proper height. On web we keep the non-flex behaviour to allow
        // the page to grow and use the browser scroll.
        Platform.OS === "web" ? {} : { flex: 1 },
      ]}>
        <Slot />
      </View>
      <AdminNav />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F6F6F6" },
  // content area that hosts the Slot; inner pages handle their own scrolling.
  // Add bottom padding so the absolute AdminNav doesn't cover content. Do NOT
  // force flex:1 here – letting the content grow lets the browser page scroll
  // naturally on web (fixes wheel/touch scrolling in web mobile view).
  // Increase padding to ensure the bottom nav (≈68px) plus some margin doesn't
  // obscure actionable buttons/cards on small viewports.
  content: { paddingBottom: 140 },
  header: { padding: 14, borderBottomWidth: 1, borderColor: "#eee", backgroundColor: "#fff", alignItems: 'flex-start' },
  title: {
    color: lightTheme.colors["primary-purple"],
    fontSize: 18,
    fontWeight: "700",
  },
  subtitle: { color: lightTheme.colors["dark-gray"], fontSize: 12, marginTop: 4 },
  // dev banner styles removed
});
