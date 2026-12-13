import React, { useEffect, useState } from "react";
import { Image, Text, View, StyleProp, ViewStyle } from "react-native";
import { lightTheme } from "../../theme";

type Props = {
  uri?: string | null;
  name?: string | null;
  size?: number;
  borderColor?: string;
  borderWidth?: number;
  // Fondo del círculo cuando no hay foto (sobre degradados conviene uno translúcido)
  backgroundColor?: string;
  textColor?: string;
  style?: StyleProp<ViewStyle>;
};

const initials = (name?: string | null) =>
  (name ?? "")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");

// Foto de perfil o, si no hay o no carga, las iniciales del nombre.
// Antes se usaba una imagen por defecto de i.ibb.co que ya no existe.
export default function Avatar({
  uri,
  name,
  size = 40,
  borderColor = "#fff",
  borderWidth = 0,
  backgroundColor = lightTheme.colors["purple-light"],
  textColor = "#fff",
  style,
}: Props) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [uri]);

  const circle = {
    width: size,
    height: size,
    borderRadius: size / 2,
    borderWidth,
    borderColor,
    overflow: "hidden" as const,
  };

  if (uri && !failed) {
    return (
      <View style={[circle, style]}>
        <Image source={{ uri }} style={{ width: "100%", height: "100%" }} onError={() => setFailed(true)} />
      </View>
    );
  }

  return (
    <View style={[circle, { backgroundColor, alignItems: "center", justifyContent: "center" }, style]}>
      <Text style={{ color: textColor, fontWeight: "700", fontSize: size * 0.4 }}>{initials(name) || "?"}</Text>
    </View>
  );
}
