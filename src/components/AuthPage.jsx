import { useState } from "react";
import { registerUser, loginUser, resetPassword } from "../firebase";

const ERROR_MESSAGES = {
  "auth/email-already-in-use": "Este correo ya está registrado.",
  "auth/invalid-email": "El correo no es válido.",
  "auth/weak-password": "La contraseña debe tener al menos 6 caracteres.",
  "auth/user-not-found": "No existe una cuenta con ese correo.",
  "auth/wrong-password": "Contraseña incorrecta.",
  "auth/invalid-credential": "Correo o contraseña incorrectos.",
  "auth/too-many-requests": "Demasiados intentos. Intenta más tarde.",
};

const Input = (props) => (
  <input
    {...props}
    className="w-full border border-gray-200 dark:border-slate-600 rounded-xl px-4 py-2.5 text-sm bg-white dark:bg-slate-700 text-gray-800 dark:text-slate-200 placeholder-gray-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-300"
  />
);

const ErrMsg = ({ text }) =>
  text ? (
    <p className="text-xs text-rose-500 bg-rose-50 dark:bg-rose-900/30 px-3 py-2 rounded-xl">
      {text}
    </p>
  ) : null;

// ─── Vista recuperar contraseña ───────────────────────────────────────────────
function ResetView({ onBack }) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const submit = async () => {
    setError("");
    if (!email) {
      setError("Ingresa tu correo electrónico.");
      return;
    }
    setLoading(true);
    try {
      await resetPassword(email);
      setSent(true);
    } catch (e) {
      setError(ERROR_MESSAGES[e.code] || "No se pudo enviar el correo.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center space-y-1">
        <div className="w-12 h-12 bg-indigo-500 rounded-2xl flex items-center justify-center mx-auto mb-3">
          <span className="text-white text-xl font-bold">Q</span>
        </div>
        <h1 className="text-xl font-semibold text-gray-800 dark:text-slate-100">
          Recuperar contraseña
        </h1>
        <p className="text-sm text-gray-400 dark:text-slate-500">
          Te enviaremos un enlace a tu correo
        </p>
      </div>
      {sent ? (
        <div className="space-y-4 text-center">
          <div className="bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 text-sm px-4 py-3 rounded-xl">
            ✅ Correo enviado a <strong>{email}</strong>.<br />
            Revisa tu bandeja de entrada.
          </div>
          <button
            onClick={onBack}
            className="text-xs text-indigo-500 hover:text-indigo-700 font-medium"
          >
            ← Volver al inicio de sesión
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          <Input
            type="email"
            placeholder="Correo electrónico"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && submit()}
          />
          <ErrMsg text={error} />
          <button
            onClick={submit}
            disabled={loading}
            className="w-full py-2.5 bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 text-white rounded-xl text-sm font-medium transition-colors"
          >
            {loading ? "Enviando..." : "Enviar enlace de recuperación"}
          </button>
          <button
            onClick={onBack}
            className="w-full py-2 text-xs text-gray-400 dark:text-slate-500 hover:text-gray-600 transition-colors"
          >
            ← Volver al inicio de sesión
          </button>
        </div>
      )}
    </div>
  );
}

// ─── Vista principal ──────────────────────────────────────────────────────────
export default function AuthPage() {
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const toggle = () => {
    setMode((m) => (m === "login" ? "register" : "login"));
    setError("");
  };

  const submit = async () => {
    setError("");
    if (!email || !password) {
      setError("Completa todos los campos.");
      return;
    }
    if (mode === "register" && password !== confirm) {
      setError("Las contraseñas no coinciden.");
      return;
    }
    setLoading(true);
    try {
      if (mode === "login") await loginUser(email, password);
      else await registerUser(email, password);
    } catch (e) {
      setError(ERROR_MESSAGES[e.code] || "Ocurrió un error. Intenta de nuevo.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900 flex items-center justify-center p-4 transition-colors">
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 w-full max-w-sm p-8">
        {mode === "reset" ? (
          <ResetView
            onBack={() => {
              setMode("login");
              setError("");
            }}
          />
        ) : (
          <div className="space-y-6">
            <div className="text-center space-y-1">
              <div className="w-12 h-12 bg-indigo-500 rounded-2xl flex items-center justify-center mx-auto mb-3">
                <span className="text-white text-xl font-bold">Q</span>
              </div>
              <h1 className="text-xl font-semibold text-gray-800 dark:text-slate-100">
                Mi Presupuesto
              </h1>
              <p className="text-sm text-gray-400 dark:text-slate-500">
                {mode === "login"
                  ? "Inicia sesión en tu cuenta"
                  : "Crea tu cuenta gratuita"}
              </p>
            </div>

            <div className="space-y-3">
              <Input
                type="email"
                placeholder="Correo electrónico"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && submit()}
              />
              <Input
                type="password"
                placeholder="Contraseña"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && submit()}
              />
              {mode === "register" && (
                <Input
                  type="password"
                  placeholder="Confirmar contraseña"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && submit()}
                />
              )}
              {mode === "login" && (
                <div className="text-right">
                  <button
                    onClick={() => {
                      setMode("reset");
                      setError("");
                    }}
                    className="text-xs text-indigo-400 hover:text-indigo-600 transition-colors"
                  >
                    ¿Olvidaste tu contraseña?
                  </button>
                </div>
              )}
              <ErrMsg text={error} />
              <button
                onClick={submit}
                disabled={loading}
                className="w-full py-2.5 bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 text-white rounded-xl text-sm font-medium transition-colors"
              >
                {loading
                  ? "Cargando..."
                  : mode === "login"
                    ? "Iniciar sesión"
                    : "Crear cuenta"}
              </button>
            </div>

            <p className="text-center text-xs text-gray-400 dark:text-slate-500">
              {mode === "login" ? "¿No tienes cuenta?" : "¿Ya tienes cuenta?"}{" "}
              <button
                onClick={toggle}
                className="text-indigo-500 hover:text-indigo-700 font-medium"
              >
                {mode === "login" ? "Regístrate" : "Inicia sesión"}
              </button>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
