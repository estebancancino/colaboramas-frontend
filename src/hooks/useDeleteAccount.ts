import { useRef, useState } from "react";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import api from "../../client";
import { useAuth } from "./useAuth";
import { useUser } from "./useUser";
import { showAlert } from "../utils/alerts";

/** Elimina la cuenta en el servidor y, solo si se borró, cierra la sesión. */
export const useDeleteAccount = () => {
  const { t } = useTranslation();
  const { user } = useUser();
  const { signOut } = useAuth();
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);
  const deletingRef = useRef(false); // evita dos peticiones con un doble toque

  const deleteAccount = async () => {
    if (deletingRef.current || !user?.id) return;
    deletingRef.current = true;
    setDeleting(true);
    try {
      await api.delete(`/users/${user.id}`);
    } catch (err: any) {
      const status = err?.response?.status;
      // 401/403: AuthProvider ya avisa que la sesión expiró y vuelve al login
      if (status !== 401 && status !== 403) {
        showAlert(
          t("settings.deleteErrorTitle"),
          t(status === 409 ? "settings.deleteOnlyAdmin" : "settings.deleteError")
        );
      }
      return;
    } finally {
      deletingRef.current = false;
      setDeleting(false);
    }

    await signOut();
    router.replace("/auth/login");
    showAlert(t("settings.deletedTitle"), t("settings.deletedBody"));
  };

  return { deleteAccount, deleting };
};
