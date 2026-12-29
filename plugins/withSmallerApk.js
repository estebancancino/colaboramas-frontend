// Reduce el tamaño del APK de Android:
// - Solo arquitecturas de teléfonos reales (ARM 64 y 32 bits). x86_64 únicamente sirve para
//   emuladores y sumaba ~27 MB al APK.
// - Librerías nativas (.so) comprimidas dentro del APK. Por defecto van sin comprimir:
//   el APK pesa casi el doble a cambio de un arranque apenas más rápido.
// Para probar en un emulador x86_64 se puede compilar con
//   ./gradlew assembleRelease -PreactNativeArchitectures=x86_64
const { withGradleProperties } = require("expo/config-plugins");

const PROPERTIES = {
  reactNativeArchitectures: "armeabi-v7a,arm64-v8a",
  "expo.useLegacyPackaging": "true",
};

module.exports = function withSmallerApk(config) {
  return withGradleProperties(config, (cfg) => {
    for (const [key, value] of Object.entries(PROPERTIES)) {
      const item = cfg.modResults.find((p) => p.type === "property" && p.key === key);
      if (item) item.value = value;
      else cfg.modResults.push({ type: "property", key, value });
    }
    return cfg;
  });
};
