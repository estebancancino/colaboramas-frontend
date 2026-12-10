import AsyncStorage from "@react-native-async-storage/async-storage";
import i18n from "../../i18n";
import React, { createContext, ReactNode, useEffect, useRef, useState } from "react";
import api, { setUnauthorizedHandler } from "../../client";
import { useUser } from "../hooks/useUser";
import { showAlert } from "../utils/alerts";

const AUTHTOKEN = "auth_token";
const AUTHUSER = "auth_user";

interface AuthContextType {
  isAuthenticated: boolean;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (
    name: string,
    email: string,
    password: string,
    role: string[]
  ) => Promise<boolean>;
  signOut: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextType | undefined>(
  undefined
);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const { setUser, loadUser } = useUser();

  useEffect(() => {
    const loadAuthState = async () => {
      try {
        const token = await AsyncStorage.getItem(AUTHTOKEN);
        if (!token) {
          setLoading(false);
          return;
        }

        api.defaults.headers.common["Authorization"] = `Bearer ${token}`;

        try {
          const { data: user } = await api.get("/auth/me", { skipAuthCheck: true });

          await AsyncStorage.setItem(AUTHUSER, JSON.stringify(user));
          setUser(user);
          setIsAuthenticated(true);
        } catch (err: any) {
          const status = err?.response?.status;
          const storedUser = await AsyncStorage.getItem(AUTHUSER);
          if ((status === 401 || status === 403) || !storedUser) {
            // Token vencido/inválido o cuenta deshabilitada: hay que volver a iniciar sesión
            await AsyncStorage.multiRemove([AUTHTOKEN, AUTHUSER]);
            delete api.defaults.headers.common["Authorization"];
            setUser(undefined);
            setIsAuthenticated(false);
          } else {
            // Sin conexión o servidor caído: se mantiene la sesión guardada en vez de
            // expulsar al usuario; las pantallas mostrarán su error y reintentarán.
            setUser(JSON.parse(storedUser));
            setIsAuthenticated(true);
          }
        }
      } catch (e) {
        console.error("Error loading auth state:", e);
      } finally {
        setLoading(false);
      }
    };

    loadAuthState();
  }, []);

  // Un 401/403 en cualquier petición puede ser token vencido o falta de permiso:
  // se confirma con /auth/me y solo si también falla se cierra la sesión.
  const checkingSession = useRef(false);
  useEffect(() => {
    setUnauthorizedHandler(async () => {
      if (checkingSession.current) return;
      if (!api.defaults.headers.common["Authorization"]) return;
      checkingSession.current = true;
      try {
        await api.get("/auth/me", { skipAuthCheck: true });
        // Sesión válida: era un 403 por permisos, no se hace nada
      } catch (err: any) {
        const status = err?.response?.status;
        if (status === 401 || status === 403) {
          await AsyncStorage.multiRemove([AUTHTOKEN, AUTHUSER, "cached_users"]);
          delete api.defaults.headers.common["Authorization"];
          setUser(undefined);
          setIsAuthenticated(false);
          showAlert(i18n.t("auth.session.expiredTitle"), i18n.t("auth.session.expiredBody"));
        }
      } finally {
        checkingSession.current = false;
      }
    });
    return () => setUnauthorizedHandler(null);
  }, []);

  const signIn = async (email: string, password: string) => {
    try {
      await AsyncStorage.multiRemove([AUTHTOKEN, AUTHUSER]);
      setUser(undefined);
      setIsAuthenticated(false);

      const response = await api.post("/auth/login", { email, password });
      const token = response.data.token;

      await AsyncStorage.setItem(AUTHTOKEN, token);
      api.defaults.headers.common["Authorization"] = `Bearer ${token}`;

      const { data: user } = await api.get("/auth/me");

      await AsyncStorage.setItem(AUTHUSER, JSON.stringify(user));
      setUser(user);
      setIsAuthenticated(true);
    } catch (error: any) {
      if (error.response?.status === 401) {
        throw new Error("INVALID_CREDENTIALS");
      }
      throw new Error("NETWORK_ERROR");
    }
  };

  const signUp = async (
    name: string,
    email: string,
    password: string,
    roles: string[]
  ): Promise<boolean> => {
    try {
      const response = await api.post("/auth/register", {
        username: name,
        email,
        password,
        roleRequest: { roleListName: roles },
      });

      const token = response.data.token;
      if (!token) return false;

      await AsyncStorage.setItem(AUTHTOKEN, token);
      api.defaults.headers.common["Authorization"] = `Bearer ${token}`;

      const { data: user } = await api.get("/auth/me");

      await AsyncStorage.setItem(AUTHUSER, JSON.stringify(user));
      setUser(user);
      setIsAuthenticated(true);
      return true;
    } catch (error) {
      console.error("Error registrando:", error);
      // Antes fallaba en silencio (p. ej. correo ya registrado) y el botón parecía no hacer nada
      showAlert(
        i18n.t("auth.register.failedTitle"),
        i18n.t("auth.register.failedBody")
      );
      return false;
    }
  };

  // ---- LOGOUT ----
  const signOut = async () => {
    // cached_users depende del usuario (excluye sus contactos), no debe pasar a otra cuenta
    await AsyncStorage.multiRemove([AUTHTOKEN, AUTHUSER, "cached_users"]);
    delete api.defaults.headers.common["Authorization"];
    setUser(undefined);
    setIsAuthenticated(false);
  };

  return (
    <AuthContext.Provider
      value={{ isAuthenticated, loading, signIn, signUp, signOut }}
    >
      {children}
    </AuthContext.Provider>
  );
};
