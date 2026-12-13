import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { Monicon } from "@monicon/native";
import { useAuth } from "../../src/hooks/useAuth";
import AuthLayout from "../layouts/authLayout";

export default function Login() {
  const { t } = useTranslation();
  const router = useRouter();
  const { signIn } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const validateEmail = (email) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  };
  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert(t("common.error"), t("auth.login.missingFields"));
      return;
    }

    if (!validateEmail(email)) {
      Alert.alert(t("auth.login.invalidEmailTitle"), t("auth.login.invalidEmailBody"));
      return;
    }

    if (password.length < 6) {
      Alert.alert(
        t("auth.login.shortPasswordTitle"),
        t("auth.login.shortPasswordBody")
      );
      return;
    }

    setLoading(true);

    const TIMEOUT = new Promise((_, reject) =>
      setTimeout(() => reject(new Error("timeout")), 5000)
    );

    try {
      await Promise.race([signIn(email, password), TIMEOUT]);

      // Wait for state updates to propagate
      await new Promise(resolve => setTimeout(resolve, 100));
      router.replace("/router/RoleRouter");
    } catch (error) {
      if (error.message === "timeout") {
        Alert.alert(
          t("common.error"),
          t("auth.login.timeout")
        );
      } else {
        Alert.alert(
          t("common.error"),
          t("auth.login.wrongCredentials")
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title={t("auth.login.title")}
      subtitle={t("auth.login.subtitle")}
      showLogo
    >
      <View style={styles.inputContainer}>
        <Monicon name="hugeicons:student" size={20} color="#3b82f6" />
        <View style={{ width: 8 }} />
        <TextInput
          style={styles.input}
          placeholder={t("auth.fields.email")}
          value={email}
          onChangeText={setEmail}
          placeholderTextColor="#3b82f6"
          autoCapitalize="none"
        />
      </View>

      <View style={styles.inputContainer}>
        <Monicon name="fluent-mdl2:lock" size={20} color="#3b82f6" />
        <View style={{ width: 8 }} />
        <TextInput
          style={styles.input}
          placeholder={t("auth.fields.password")}
          value={password}
          onChangeText={setPassword}
          placeholderTextColor="#3b82f6"
          secureTextEntry={!showPassword}
        />
        <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
          <Monicon
            name={showPassword ? "fluent-mdl2:view" : "mdi-light:eye-off"}
            size={20}
            color="#3b82f6"
          />
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        style={[styles.loginButton, loading && { opacity: 0.7 }]}
        onPress={handleLogin}
        disabled={loading}
      >
        <Text style={styles.loginButtonText}>
          {loading ? t("auth.login.submitting") : t("auth.login.title")}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => router.push("/auth/preregister")}>
        <Text style={styles.registerLink}>{t("auth.login.noAccount")}</Text>
      </TouchableOpacity>
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#3b82f6",
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 16,
    backgroundColor: "rgba(255,255,255,0.9)",
  },
  input: {
    flex: 1,
    color: "#3b82f6",
    fontSize: 16,
  },
  errorText: {
    color: "#ef4444",
    fontSize: 14,
    marginBottom: 16,
    textAlign: "center",
  },
  loginButton: {
    backgroundColor: "#3b82f6",
    paddingVertical: 12,
    borderRadius: 6,
    alignItems: "center",
    marginBottom: 16,
    alignSelf: "center",
    width: "80%",
  },
  loginButtonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 16,
  },
  registerLink: {
    textAlign: "center",
    color: "#60a5fa",
    textDecorationLine: "underline",
    fontSize: 14,
  },
});
