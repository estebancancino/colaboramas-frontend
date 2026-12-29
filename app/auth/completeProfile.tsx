import React from "react";
import { useTranslation } from "react-i18next";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Switch,
  Image,
  Platform,
  KeyboardAvoidingView,
} from "react-native";
import Select from "../components/AuthSelect";
import MultiSelectDropdown from "../components/MultiSelectDropdown";
import { useProfileEdit } from "../../src/hooks/useProfileEdit";
import AuthLayout from "../layouts/authLayout";
import { Monicon } from "@monicon/native";

export default function ProfileEditView() {
  const { t } = useTranslation();

  const {
    formData,
    handleChange,
    pickImage,
    handleSubmit,
    submitting,
    skipProfile,
    countries,
    filteredCities,
    researchFieldsList,
    interestsList,
    addEducationEntry,
    removeEducationEntry,
    updateEducationEntry,
  } = useProfileEdit();

  return (
    <AuthLayout title={t("completeProfile.title")} card cardGradient showLogo={false}>
   
      <View className={Platform.OS === "web" ? "pb-4" : ""}>
        {/* FOTO */}
        <View className="items-center mb-5">
          <TouchableOpacity
            className="w-28 h-28 rounded-full bg-white/30 items-center justify-center overflow-hidden"
            onPress={pickImage}
          >
            {formData.profileImage ? (
              <Image
                source={{ uri: formData.profileImage }}
                className="w-full h-full"
              />
            ) : (
              <Text className="text-white text-center">{t("completeProfile.uploadImage")}</Text>
            )}
          </TouchableOpacity>
          <Text className="text-white mt-2 underline">{t("completeProfile.changePhoto")}</Text>
        </View>

        {/* PAIS */}
        <Select
          label={t("profile.fields.pais")}
          options={countries.map((country) => country.value)}
          value={formData.pais}
          onSelect={(val) => {
            handleChange("pais", val.trim());
          }}
        />

        {/* CIUDAD */}
        <Select
          label={t("profile.fields.ciudad")}
          options={filteredCities}
          value={formData.ciudad}
          onSelect={(val) => handleChange("ciudad", val)}
        />

        {/* CAMPOS DE INVESTIGACIÓN */}
        <MultiSelectDropdown
          label={t("completeProfile.researchFields")}
          options={researchFieldsList}
          selected={formData.camposInvestigacion}
          setSelected={(values) => handleChange("camposInvestigacion", values)}
        />

        {/* LÍNEAS DE INTERÉS */}
        <MultiSelectDropdown
          label={t("completeProfile.interestLines")}
          options={interestsList}
          selected={formData.lineasInteres}
          setSelected={(values) => handleChange("lineasInteres", values)}
        />

        {/* EDUCACIÓN - HISTORIAL */}
        <View className="mb-4">
          <Text className="text-white mb-2 font-semibold">{t("completeProfile.education")}</Text>
          {formData.historialEducativo.map((edu, index) => (
            <View key={index} className="mb-3 p-3 bg-white/10 rounded-lg">
              <TextInput
                className="bg-white rounded-lg px-3 py-2 text-gray-800 mb-2"
                placeholder={t("completeProfile.institution")}
                placeholderTextColor="#aaa"
                value={edu.institucion}
                onChangeText={(text) =>
                  updateEducationEntry(index, "institucion", text)
                }
              />
              <TextInput
                className="bg-white rounded-lg px-3 py-2 text-gray-800 mb-2"
                placeholder={t("completeProfile.degree")}
                placeholderTextColor="#aaa"
                value={edu.titulo}
                onChangeText={(text) => updateEducationEntry(index, "titulo", text)}
              />
              {formData.historialEducativo.length > 1 && (
                <TouchableOpacity
                  className="flex-row items-center justify-center py-2"
                  onPress={() => removeEducationEntry(index)}
                >
                  <Monicon name="mdi:trash-can" size={18} color="#ff6b6b" />
                  <Text className="text-red-400 ml-1">{t("completeProfile.remove")}</Text>
                </TouchableOpacity>
              )}
            </View>
          ))}
          <TouchableOpacity
            className="flex-row items-center justify-center py-2 border border-white/50 rounded-lg"
            onPress={addEducationEntry}
          >
            <Monicon name="mdi:plus" size={18} color="white" />
            <Text className="text-white ml-1">{t("completeProfile.addEducation")}</Text>
          </TouchableOpacity>
        </View>

        {/* MOTIVACIONES */}
        <View className="mb-4">
          <Text className="text-white mb-1">{t("profile.fields.motivaciones")}</Text>
          <TextInput
            className="bg-white rounded-lg px-3 py-2 text-gray-800"
            placeholder={t("completeProfile.motivationsPlaceholder")}
            placeholderTextColor="#aaa"
            value={formData.motivaciones}
            onChangeText={(text) => handleChange("motivaciones", text)}
            multiline
            numberOfLines={3}
          />
        </View>

        {/* ACTIVIDADES PERSONALES */}
        <View className="mb-4">
          <Text className="text-white mb-1">{t("completeProfile.activities")}</Text>
          <TextInput
            className="bg-white rounded-lg px-3 py-2 text-gray-800"
            placeholder={t("completeProfile.activitiesPlaceholder")}
            placeholderTextColor="#aaa"
            value={formData.actividadesPersonales}
            onChangeText={(text) => handleChange("actividadesPersonales", text)}
            multiline
            numberOfLines={3}
          />
        </View>

        {/* PROYECTOS RECIENTES */}
        <View className="mb-4">
          <Text className="text-white mb-1">{t("completeProfile.projects")}</Text>
          <TextInput
            className="bg-white rounded-lg px-3 py-2 text-gray-800"
            placeholder={t("completeProfile.projectsPlaceholder")}
            placeholderTextColor="#aaa"
            value={formData.proyectosRecientes}
            onChangeText={(text) => handleChange("proyectosRecientes", text)}
            multiline
            numberOfLines={3}
          />
        </View>

        {/* TÉRMINOS Y CONDICIONES */}
        <View className="flex-row items-center mt-4 mb-4">
          <Switch
            value={formData.aceptaTerminos}
            onValueChange={(val) => handleChange("aceptaTerminos", val)}
          />
          <Text className="text-white ml-3">
            {t("completeProfile.acceptTerms")}{" "}
            <Text className="text-pink-300 underline">{t("completeProfile.terms")}</Text>
          </Text>
        </View>
      </View>

      {/* BOTONES (la cuenta ya está creada: no hay "Volver" al registro ni enlace a login) */}
      <TouchableOpacity
        className="bg-white py-3 rounded-lg items-center"
        disabled={submitting}
        style={{ opacity: submitting ? 0.6 : 1 }}
        onPress={handleSubmit}
      >
        <Text className="text-purple-700 font-bold">
          {submitting ? t("completeProfile.saving") : t("completeProfile.save")}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity disabled={submitting} onPress={skipProfile}>
        <Text className="text-white text-center mt-3 underline">{t("completeProfile.skip")}</Text>
      </TouchableOpacity>
    </AuthLayout>
  );
}