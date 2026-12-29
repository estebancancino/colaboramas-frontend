import { Linking, Platform } from "react-native";
import { requireOptionalNativeModule } from "expo-modules-core";

type EmailChooserNative = { open(to: string, subject: string, chooserTitle: string): boolean };

const Native = requireOptionalNativeModule<EmailChooserNative>("EmailChooser");

/**
 * Abre un correo nuevo a `to` con `subject`.
 * En Android muestra la lista de apps de correo; en web/iOS usa mailto:.
 * Devuelve false si no se pudo abrir.
 */
export async function openEmailChooser(to: string, subject: string, chooserTitle: string): Promise<boolean> {
  if (Platform.OS === "android" && Native) {
    try {
      return Native.open(to, subject, chooserTitle);
    } catch {
      return false;
    }
  }
  try {
    await Linking.openURL(`mailto:${to}?subject=${encodeURIComponent(subject)}`);
    return true;
  } catch {
    return false;
  }
}
