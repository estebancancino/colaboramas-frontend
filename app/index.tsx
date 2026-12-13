import React from "react";
import "./global.css";
import RoleRouter from "./router/RoleRouter";

// Al abrir la app: si hay una sesión guardada y válida, RoleRouter lleva al inicio
// según el rol; si no, al login. (Antes siempre iba al login y obligaba a entrar de nuevo.)
export default function Index() {
  return <RoleRouter />;
}
