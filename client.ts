import axios from "axios";
import { Platform } from "react-native";

// URL base de la API (incluye el prefijo /api), p. ej. https://colaboramas.example.cl/api.
// Expo la incrusta en el bundle al compilar: definirla en .env (ver .env.example)
// o en las variables de entorno de EAS para los builds.
const ENV_API_URL = process.env.EXPO_PUBLIC_API_URL?.trim().replace(/\/+$/, "");

// Respaldo para desarrollo local cuando EXPO_PUBLIC_API_URL no está definida.
// - Android emulator (Android Studio): `10.0.2.2`.
// - Genymotion: `10.0.3.2`.
// - Dispositivo físico: la IP de tu equipo en la red local.
const LOCAL_IP = "172.30.197.106";
const PORT = 8080;

const baseURL =
  ENV_API_URL ||
  (Platform.OS === "web"
    ? `http://localhost:${PORT}/api`
    : `http://${LOCAL_IP}:${PORT}/api`);
console.log("🌐 API BASE URL:", baseURL);

const api = axios.create({
  baseURL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Marca para peticiones que no deben disparar la verificación de sesión
declare module "axios" {
  interface AxiosRequestConfig {
    skipAuthCheck?: boolean;
  }
}

// ---- Sesión vencida ----
// El backend responde 403 tanto con un token vencido/inválido (o cuenta deshabilitada)
// como cuando el usuario no tiene permiso para algo. Por eso el interceptor no cierra la
// sesión directamente: avisa a AuthProvider, que confirma con /auth/me antes de cerrarla.
type UnauthorizedHandler = () => void;
let onUnauthorized: UnauthorizedHandler | null = null;

export const setUnauthorizedHandler = (handler: UnauthorizedHandler | null) => {
  onUnauthorized = handler;
};

// Peticiones que no deben disparar la verificación (login/registro, y la propia verificación)
const SKIP_AUTH_CHECK = ["/auth/login", "/auth/register"];

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const config = error?.config ?? {};
    const sentToken = Boolean(
      config.headers?.Authorization ?? config.headers?.authorization
    );
    const url = String(config.url ?? "");
    if (
      (status === 401 || status === 403) &&
      sentToken &&
      !config.skipAuthCheck &&
      !SKIP_AUTH_CHECK.some((p) => url.includes(p))
    ) {
      onUnauthorized?.();
    }
    return Promise.reject(error);
  }
);

export default api;
