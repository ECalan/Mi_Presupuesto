import { useState } from "react";
import {
  updateUserProfile,
  changePassword,
  reauthenticate,
  deleteAccount,
  logoutUser,
} from "../firebase";

const ERROR_MESSAGES = {
  "auth/wrong-password": "Contraseña actual incorrecta.",
  "auth/invalid-credential": "Contraseña actual incorrecta.",
  "auth/weak-password": "La nueva contraseña debe tener al menos 6 caracteres.",
  "auth/requires-recent-login":
    "Por seguridad, vuelve a iniciar sesión antes de realizar este cambio.",
  "auth/too-many-requests": "Demasiados intentos. Intenta más tarde.",
};
const errMsg = (e) =>
  ERROR_MESSAGES[e.code] || "Ocurrió un error. Intenta de nuevo.";

const Section = ({ title, children }) => (
  <div className="border border-gray-100 dark:border-slate-700 rounded-2xl p-4 space-y-3">
    <h3 className="text-sm font-semibold text-gray-700 dark:text-slate-300">
      {title}
    </h3>
    {children}
  </div>
);

const Input = (props) => (
  <input
    {...props}
    className="w-full border border-gray-200 dark:border-slate-600 rounded-xl px-4 py-2.5 text-sm bg-white dark:bg-slate-700 text-gray-800 dark:text-slate-200 placeholder-gray-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-300"
  />
);

const Btn = ({ danger, disabled, onClick, children }) => (
  <button
    onClick={onClick}
    disabled={disabled}
    className={`w-full py-2.5 rounded-xl text-sm font-medium transition-colors disabled:opacity-50 ${
      danger
        ? "bg-rose-500 hover:bg-rose-600 text-white"
        : "bg-indigo-500 hover:bg-indigo-600 text-white"
    }`}
  >
    {children}
  </button>
);

const Alert = ({ type, msg }) =>
  msg ? (
    <p
      className={`text-xs px-3 py-2 rounded-xl ${
        type === "ok"
          ? "bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400"
          : "bg-rose-50 dark:bg-rose-900/30 text-rose-500 dark:text-rose-400"
      }`}
    >
      {msg}
    </p>
  ) : null;

export default function ProfilePage({ user }) {
  // Nombre
  const [name, setName] = useState(user.displayName || "");
  const [nameLoading, setNL] = useState(false);
  const [nameMsg, setNameMsg] = useState({ type: "", text: "" });

  // Contraseña
  const [currPass, setCurrPass] = useState("");
  const [newPass, setNewPass] = useState("");
  const [confPass, setConfPass] = useState("");
  const [passLoading, setPL] = useState(false);
  const [passMsg, setPassMsg] = useState({ type: "", text: "" });

  // Eliminar cuenta
  const [delPass, setDelPass] = useState("");
  const [delLoading, setDL] = useState(false);
  const [delMsg, setDelMsg] = useState({ type: "", text: "" });
  const [delConfirm, setDelConfirm] = useState(false);

  const saveName = async () => {
    if (!name.trim()) {
      setNameMsg({ type: "err", text: "El nombre no puede estar vacío." });
      return;
    }
    setNL(true);
    setNameMsg({ type: "", text: "" });
    try {
      await updateUserProfile(name.trim());
      setNameMsg({ type: "ok", text: "✅ Nombre actualizado correctamente." });
    } catch (e) {
      setNameMsg({ type: "err", text: errMsg(e) });
    } finally {
      setNL(false);
    }
  };

  const savePass = async () => {
    setPassMsg({ type: "", text: "" });
    if (!currPass || !newPass || !confPass) {
      setPassMsg({ type: "err", text: "Completa todos los campos." });
      return;
    }
    if (newPass !== confPass) {
      setPassMsg({ type: "err", text: "Las contraseñas nuevas no coinciden." });
      return;
    }
    if (newPass.length < 6) {
      setPassMsg({ type: "err", text: "Mínimo 6 caracteres." });
      return;
    }
    setPL(true);
    try {
      await reauthenticate(currPass);
      await changePassword(newPass);
      setCurrPass("");
      setNewPass("");
      setConfPass("");
      setPassMsg({ type: "ok", text: "✅ Contraseña cambiada correctamente." });
    } catch (e) {
      setPassMsg({ type: "err", text: errMsg(e) });
    } finally {
      setPL(false);
    }
  };

  const handleDelete = async () => {
    if (!delPass) {
      setDelMsg({ type: "err", text: "Ingresa tu contraseña para confirmar." });
      return;
    }
    setDL(true);
    setDelMsg({ type: "", text: "" });
    try {
      await reauthenticate(delPass);
      await deleteAccount();
      await logoutUser();
    } catch (e) {
      setDelMsg({ type: "err", text: errMsg(e) });
      setDL(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Info */}
      <div className="flex items-center gap-3 pb-3 border-b border-gray-100 dark:border-slate-700">
        <div className="w-10 h-10 rounded-2xl bg-indigo-500 flex items-center justify-center text-white font-semibold flex-shrink-0">
          {(user.displayName || user.email)[0].toUpperCase()}
        </div>
        <div className="min-w-0">
          <p className="text-sm font-medium text-gray-800 dark:text-slate-100 truncate">
            {user.displayName || "Sin nombre"}
          </p>
          <p className="text-xs text-gray-400 dark:text-slate-500 truncate">
            {user.email}
          </p>
        </div>
      </div>

      {/* Nombre */}
      <Section title="Nombre de perfil">
        <Input
          type="text"
          placeholder="Tu nombre"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && saveName()}
        />
        <Alert type={nameMsg.type} msg={nameMsg.text} />
        <Btn onClick={saveName} disabled={nameLoading}>
          {nameLoading ? "Guardando..." : "Guardar nombre"}
        </Btn>
      </Section>

      {/* Contraseña */}
      <Section title="Cambiar contraseña">
        <Input
          type="password"
          placeholder="Contraseña actual"
          value={currPass}
          onChange={(e) => setCurrPass(e.target.value)}
        />
        <Input
          type="password"
          placeholder="Nueva contraseña"
          value={newPass}
          onChange={(e) => setNewPass(e.target.value)}
        />
        <Input
          type="password"
          placeholder="Confirmar contraseña"
          value={confPass}
          onChange={(e) => setConfPass(e.target.value)}
        />
        <Alert type={passMsg.type} msg={passMsg.text} />
        <Btn onClick={savePass} disabled={passLoading}>
          {passLoading ? "Guardando..." : "Cambiar contraseña"}
        </Btn>
      </Section>

      {/* Eliminar cuenta */}
      <Section title="Zona de peligro">
        {!delConfirm ? (
          <button
            onClick={() => setDelConfirm(true)}
            className="w-full py-2.5 rounded-xl text-sm font-medium border border-rose-300 dark:border-rose-700 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20 transition-colors"
          >
            Eliminar mi cuenta
          </button>
        ) : (
          <div className="space-y-3">
            <p className="text-xs text-gray-500 dark:text-slate-400">
              Esta acción es <strong>irreversible</strong>. Se eliminarán tu
              cuenta y todos tus datos.
            </p>
            <Input
              type="password"
              placeholder="Tu contraseña actual"
              value={delPass}
              onChange={(e) => setDelPass(e.target.value)}
            />
            <Alert type={delMsg.type} msg={delMsg.text} />
            <div className="flex gap-2">
              <button
                onClick={() => {
                  setDelConfirm(false);
                  setDelPass("");
                  setDelMsg({ type: "", text: "" });
                }}
                className="flex-1 py-2 rounded-xl text-xs border border-gray-200 dark:border-slate-600 text-gray-500 dark:text-slate-400 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleDelete}
                disabled={delLoading}
                className="flex-1 py-2 rounded-xl text-xs bg-rose-500 hover:bg-rose-600 disabled:opacity-50 text-white font-medium transition-colors"
              >
                {delLoading ? "Eliminando..." : "Sí, eliminar"}
              </button>
            </div>
          </div>
        )}
      </Section>
    </div>
  );
}
