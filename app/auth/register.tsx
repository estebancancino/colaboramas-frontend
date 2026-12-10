import React from "react";
import { useTranslation } from "react-i18next";
import { TouchableOpacity, Text, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import useRegister from "../../src/hooks/useRegister";
import AuthLayout from "../layouts/authLayout";
import FormField from "../components/FormField";
export default function RegisterScreen() {
  const { t } = useTranslation();
  const { role } = useLocalSearchParams<{ role?: string }>();
  const router = useRouter();

  const {
    name,
    setName,
    email,
    setEmail,
    password,
    setPassword,
    confirmPassword,
    setConfirmPassword,
    errors,
    handleRegister,
  } = useRegister();

  const onRegister = async () => {
    const roles = role ? [role as "ACADEMICO" | "COMUNICADOR"] : [];
    const success = await handleRegister(roles);

    if (!success) return;

    router.push("/auth/completeProfile");
  };

  return (
    <AuthLayout title={t("auth.register.title")} card cardGradient showLogo={false}>
      <View className="w-full space-y-2 ">
        <FormField
          value={name}
          onChangeText={setName}
          placeholder={t("auth.fields.name")}
          error={errors.name}
        />

        <FormField
          value={email}
          onChangeText={setEmail}
          placeholder={t("auth.fields.email")}
          error={errors.email}
          keyboardType="email-address"
        />

        <FormField
          value={password}
          onChangeText={setPassword}
          placeholder={t("auth.fields.password")}
          secureTextEntry
          error={errors.password}
        />

        <FormField
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          placeholder={t("auth.fields.confirmPassword")}
          secureTextEntry
          error={errors.confirmPassword}
        />

        {/* BOTON */}
        <TouchableOpacity
          onPress={onRegister}
          className="w-[80%] mt-4 self-center rounded-md overflow-hidden"
        >
          <Text
            className="
      text-center text-white font-semibold text-base py-3
      bg-blue-500
    "
          >
            {t("auth.register.submit")}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => router.push("/auth/login")}>
          <Text className="text-center text-blue-300 underline text-sm mt-2">
            {t("auth.register.haveAccount")}
          </Text>
        </TouchableOpacity>
      </View>

      
    </AuthLayout>
  );
}
