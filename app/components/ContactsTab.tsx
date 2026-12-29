import React, { useState } from "react";
import { View, Text, TouchableOpacity } from "react-native";
import Avatar from "./Avatar";
import { LinearGradient } from "expo-linear-gradient";
import { lightTheme } from "../../theme";
import { useContacts } from "../../src/hooks/useContact";
import { useUser } from "../../src/hooks/useUser";
import { useTranslation } from "react-i18next";
import { confirmAction, showAlert } from "../../src/utils/alerts";
import { openEmailChooser } from "../../modules/email-chooser";

export type ContactsTabType = "aceptadas" | "recibidas" | "enviadas";

interface Props {
  type: ContactsTabType;
}

const ACCEPT_COLOR = "#82A50B";
const REJECT_COLOR = "#E91E63";

export default function ContactsTab({ type }: Props) {
  const { t } = useTranslation();
  const { user: me } = useUser();
  const {
    receivedMessages,
    sentMessages,
    acceptedMessages,
    respondToMessage,
    reportUser,
  } = useContacts();
  // Evita responder dos veces la misma solicitud mientras la petición está en curso
  const [busyId, setBusyId] = useState<string | null>(null);

  const data =
    type === "aceptadas"
      ? acceptedMessages
      : type === "recibidas"
      ? receivedMessages
      : sentMessages;

  if (data.length === 0) {
    return (
      <Text className="text-center mt-5" style={{ color: "#666" }}>
        {t(`contacts.empty.${type}`)}
      </Text>
    );
  }

  // Avisa con qué correo escribir (el registrado, para que la otra persona lo reconozca)
  // y abre la lista de apps de correo con destinatario y asunto prellenados
  const writeEmail = (email: string, name: string, subject?: string) => {
    confirmAction(
      t("contacts.emailNotice.title", { name }),
      t("contacts.emailNotice.body", { name, myEmail: me?.email ?? "" }),
      t("contacts.emailNotice.open"),
      t("contacts.confirm.cancel"),
      async () => {
        const opened = await openEmailChooser(
          email,
          subject ? `Agora: ${subject}` : "Agora",
          t("contacts.emailNotice.chooserTitle")
        );
        if (!opened) {
          showAlert(t("contacts.actions.communicate"), t("contacts.noEmailApp", { email }));
        }
      }
    );
  };

  const respond = (c: any, name: string, accepted: boolean) => {
    const run = async () => {
      setBusyId(c.id);
      try {
        await respondToMessage(c.id, accepted);
      } catch {
        showAlert(t("profile.error"), t("contacts.confirm.respondError"));
      } finally {
        setBusyId(null);
      }
    };
    confirmAction(
      t(accepted ? "contacts.confirm.acceptTitle" : "contacts.confirm.rejectTitle"),
      t(accepted ? "contacts.confirm.acceptBody" : "contacts.confirm.rejectBody", { name }),
      t(accepted ? "contacts.actions.accept" : "contacts.actions.reject"),
      t("contacts.confirm.cancel"),
      run,
      !accepted
    );
  };

  const report = (userId: number, name: string) => {
    confirmAction(
      t("contacts.confirm.reportTitle"),
      t("contacts.confirm.reportBody", { name }),
      t("contacts.actions.report"),
      t("contacts.confirm.cancel"),
      async () => {
        const ok = await reportUser(userId);
        showAlert(
          t("contacts.actions.report"),
          t(ok ? "contacts.confirm.reportDone" : "contacts.confirm.reportError")
        );
      },
      true
    );
  };

  return (
    <View className="flex-col w-full max-w-[375px] mx-auto" style={{ gap: 12 }}>
      {data.map((c) => {
        // La otra persona de la solicitud: en "aceptadas" hay recibidas y enviadas mezcladas
        const iAmSender = me?.id != null && Number(c.fromUserId) === Number(me.id);
        const user = (type === "recibidas" || (type === "aceptadas" && !iAmSender)
          ? c.fromUser
          : c.toUser) ?? {};
        const pending = c.status === "pending";
        const busy = busyId === c.id;

        return (
          <LinearGradient
            key={c.id}
            colors={[lightTheme.colors["primary-pink"], lightTheme.colors["primary-purple"]]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            // Esquinas y relleno con style: en Android el degradado ignora className
            style={{
              borderRadius: 12,
              overflow: "hidden",
              padding: 4,
              elevation: 2,
              shadowColor: "#000",
              shadowOpacity: 0.1,
              shadowRadius: 4,
              shadowOffset: { width: 0, height: 2 },
            }}
          >
            <View className="rounded-lg p-4 bg-transparent space-y-2">
              {/* USER HEADER */}
              <View className="flex-row items-center" style={{ gap: 12 }}>
                <Avatar
                  uri={user.imageUrl}
                  name={user.username}
                  size={44}
                  borderWidth={2}
                  backgroundColor="rgba(255,255,255,0.25)"
                />
                <View className="flex-1">
                  <Text className="text-white font-bold text-base">{user.username}</Text>
                  <Text className="text-white text-sm">{user.email}</Text>
                </View>
              </View>

              {/* MESSAGE */}
              {c.subject ? (
                <Text className="text-white font-semibold">{c.subject}</Text>
              ) : null}
              <Text className="text-white">{c.message}</Text>

              {/* ACEPTADAS: escribirle un correo a la otra persona */}
              {type === "aceptadas" && user.email ? (
                <View className="items-end mt-2">
                  <TouchableOpacity
                    className="rounded-md px-3 py-1"
                    style={{ backgroundColor: ACCEPT_COLOR, borderWidth: 1, borderColor: "#fff" }}
                    onPress={() => writeEmail(user.email, user.username, c.subject)}
                    accessibilityRole="button"
                  >
                    <Text className="text-white font-semibold">
                      {t("contacts.actions.communicate")}
                    </Text>
                  </TouchableOpacity>
                </View>
              ) : null}

              {/* RECIBIDAS pendientes: Reportar a la izquierda (separado), Rechazar/Aceptar a la derecha */}
              {type === "recibidas" && pending && (
                <View
                  className="flex-row items-center justify-between mt-2"
                  style={{ opacity: busy ? 0.6 : 1 }}
                >
                  <TouchableOpacity
                    className="rounded-md px-3 py-1"
                    style={{ borderWidth: 1, borderColor: "#fff" }}
                    disabled={busy}
                    onPress={() => report(user.id, user.username)}
                  >
                    <Text className="text-white font-semibold">
                      {t("contacts.actions.report")}
                    </Text>
                  </TouchableOpacity>

                  <View className="flex-row" style={{ gap: 8 }}>
                    <TouchableOpacity
                      className="rounded-md px-3 py-1"
                      style={{ backgroundColor: REJECT_COLOR, borderWidth: 1, borderColor: "#fff" }}
                      disabled={busy}
                      onPress={() => respond(c, user.username, false)}
                    >
                      <Text className="text-white font-semibold">
                        {t("contacts.actions.reject")}
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      className="rounded-md px-3 py-1"
                      style={{ backgroundColor: ACCEPT_COLOR, borderWidth: 1, borderColor: "#fff" }}
                      disabled={busy}
                      onPress={() => respond(c, user.username, true)}
                    >
                      <Text className="text-white font-semibold">
                        {t("contacts.actions.accept")}
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}

              {/* ENVIADAS pendientes y rechazadas, RECIBIDAS que rechazaste */}
              {(type === "enviadas" || (type === "recibidas" && !pending)) && (
                <View className="items-end">
                  <View
                    className="rounded-md px-3 py-1"
                    style={{ backgroundColor: pending ? lightTheme.colors["orange"] : REJECT_COLOR }}
                  >
                    <Text className="text-white font-semibold">
                      {t(
                        pending
                          ? "contacts.status.pending"
                          : type === "enviadas"
                          ? "contacts.status.rejected"
                          : "contacts.status.youRejected"
                      )}
                    </Text>
                  </View>
                </View>
              )}
            </View>
          </LinearGradient>
        );
      })}
    </View>
  );
}
